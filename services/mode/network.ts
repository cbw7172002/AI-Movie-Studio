
import { ModelConfig } from "./types";

// --- Interceptor System ---
export interface InterceptorContext {
  requestPayload?: any;
  config?: ModelConfig;
  url?: string;
  method?: string;
}

export type RequestInterceptor = (payload: any, config: ModelConfig) => any;
export type ResponseInterceptor = (response: any, context: InterceptorContext) => any;

const requestInterceptors: RequestInterceptor[] = [];
const responseInterceptors: ResponseInterceptor[] = [];

export const addRequestInterceptor = (fn: RequestInterceptor) => {
  requestInterceptors.push(fn);
};

export const removeRequestInterceptor = (fn: RequestInterceptor) => {
  const idx = requestInterceptors.indexOf(fn);
  if (idx !== -1) requestInterceptors.splice(idx, 1);
};

export const addResponseInterceptor = (fn: ResponseInterceptor) => {
  responseInterceptors.push(fn);
};

export const removeResponseInterceptor = (fn: ResponseInterceptor) => {
  const idx = responseInterceptors.indexOf(fn);
  if (idx !== -1) responseInterceptors.splice(idx, 1);
};

export const clearInterceptors = () => {
  requestInterceptors.length = 0;
  responseInterceptors.length = 0;
};

/**
 * Default response interceptor: strip instruction text echoed back by models.
 * Some models (e.g. agnes-2.0-flash) return the full instruction prompt as the response
 * instead of just the generated output. This interceptor detects such echoes and
 * extracts the original user input from the 原文："xxx" pattern.
 */
const INSTRUCTION_KEYWORDS = [
  '请根据这段文字',
  '生成适合AI图像生成的提示词',
  '只返回提示词文本',
  '原文：',
  '原文:',
];

/**
 * Try to extract user's original input from a model response that echoes
 * the full request payload as a JSON string (e.g. agnes-2.0-flash bug).
 * The response content looks like: {"model":"...","messages":[{"role":"user","content":"原文：\"xxx\""}]}
 */
const tryExtractFromSerializedRequest = (content: string): string | null => {
  if (!content.startsWith('{') && !content.startsWith('{')) return null;
  try {
    const parsed = JSON.parse(content);
    // Could be a request echo: { model, messages }
    if (parsed.messages?.length) {
      for (const msg of parsed.messages) {
        if (msg.role === 'user' && msg.content) {
          return extractOriginalInput(msg.content);
        }
      }
    }
    // Could be a nested response: { choices: [{ message: { content } }] }
    if (parsed.choices?.[0]?.message?.content) {
      const nested = parsed.choices[0].message.content;
      if (typeof nested === 'string') return extractOriginalInput(nested);
    }
  } catch {}
  return null;
};

const extractOriginalInput = (text: string): string | null => {
  if (!text) return null;

  // Check if text contains instruction keywords
  const isInstruction = INSTRUCTION_KEYWORDS.some(k => text.includes(k));
  if (!isInstruction) return null;

  // Try to extract from 原文："xxx" or 原文：'xxx'
  const match = text.match(/原文[：:]\s*"([^"]+)"|原文[：:]\s*'([^']+)'/);
  if (match) return match[1] || match[2];

  // Try escaped quotes (JSON serialized): 原文：\"xxx\"
  const escapedMatch = text.match(/原文[：:]\s*\\"([^\\"]+)\\"/);
  if (escapedMatch) return escapedMatch[1];

  return null;
};

export const stripInstructionEcho: ResponseInterceptor = (response, _context) => {
  if (!response?.choices?.[0]?.message?.content) return response;
  let content: string = response.choices[0].message.content;

  // Step 1: If content looks like a serialized JSON request, parse and extract
  const fromRequest = tryExtractFromSerializedRequest(content);
  if (fromRequest) {
    response.choices[0].message.content = fromRequest;
    return response;
  }

  // Step 2: Direct instruction keyword check + 原文 extraction
  const hasInstructionKeyword = INSTRUCTION_KEYWORDS.some(k => content.includes(k));
  if (hasInstructionKeyword) {
    const originalInput = extractOriginalInput(content);
    if (originalInput) {
      response.choices[0].message.content = originalInput;
      return response;
    }
  }

  // Step 3: Fallback — if response equals the last user message, strip it
  const messages = _context.requestPayload?.messages;
  if (messages?.length) {
    const lastUserMsg = [...messages].reverse().find((m: any) => m.role === 'user');
    if (lastUserMsg?.content) {
      const userContent = typeof lastUserMsg.content === 'string'
        ? lastUserMsg.content
        : '';
      if (userContent && (content === userContent || content.includes(userContent))) {
        const cleaned = content.replace(userContent, '').trim()
          .replace(/^[：:，,\s]+/, '').trim();
        if (cleaned) {
          response.choices[0].message.content = cleaned;
          return response;
        }
      }
    }
  }

  return response;
};

addResponseInterceptor(stripInstructionEcho);

// --- URL Construction ---

export const constructUrl = (baseUrl: string, endpointPath: string) => {
    let base = baseUrl ? baseUrl.replace(/\/$/, '') : '';
    let path = endpointPath.replace(/^\//, '');

    if (base.endsWith('/v1') && path.startsWith('v1/')) {
        path = path.substring(3);
    }
    if (!base) return `/${path}`;
    return `${base}/${path}`;
};

export const fetchThirdParty = async (url: string, method: string, body: any, config: ModelConfig, options: { timeout?: number, retries?: number, isFormData?: boolean } = {}) => {
  const { timeout = 60000, retries = 0, isFormData = false } = options;
  
  if (!config.key) {
      throw new Error("API Key missing. Please configure it in settings.");
  }

  let processedBody = body;
  for (const interceptor of requestInterceptors) {
    processedBody = interceptor(processedBody, config);
  }

  const headers: any = {
    'Authorization': `Bearer ${config.key}`
  };
  
  if (!isFormData && method.toUpperCase() !== 'GET') {
      headers['Content-Type'] = 'application/json';
  }
  
  let lastError: any = new Error("Request failed");

  for (let attempt = 0; attempt <= retries; attempt++) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const fetchOptions: any = {
        method,
        headers,
        signal: controller.signal,
        credentials: 'omit',
      };
      
      if (processedBody) {
          fetchOptions.body = isFormData ? processedBody : JSON.stringify(processedBody);
      }

      try {
		  console.log("真实请求地址：", url);
          const response = await fetch(url, fetchOptions);
          clearTimeout(timeoutId);

          if (!response.ok) {
            const errText = await response.text();
            let errMsg = errText;
            let errType = '';
            let errCode = '';
            try {
                const jsonErr = JSON.parse(errText);
                if (jsonErr.error && jsonErr.error.message) {
                    errMsg = jsonErr.error.message;
                    errType = jsonErr.error.type || jsonErr.error.error_type || '';
                    errCode = jsonErr.error.code || jsonErr.error.error_code || '';
                } else if (jsonErr.message) {
                    errMsg = jsonErr.message;
                } else if (jsonErr.fail_reason) {
                    errMsg = jsonErr.fail_reason;
                }
                if (!errType) errType = jsonErr.type || jsonErr.error_type || '';
                if (!errCode) errCode = jsonErr.code || jsonErr.error_code || '';
            } catch (e) {}
            const details: string[] = [];
            if (errType) details.push(`[${errType}]`);
            if (errCode) details.push(`(${errCode})`);
            details.push(errMsg);
            const error: any = new Error(`API Error ${response.status}: ${details.join(' ')}`);
            if (errType) error.name = String(errType);
            if (errCode) error.code = errCode;
            error.status = response.status;
            if (response.status >= 400 && response.status < 500 && response.status !== 429 && response.status !== 408) {
                error.isNonRetryable = true;
            }
            throw error;
          }

          const text = await response.text();
          try {
              if (!text) return {}; 
              const result = JSON.parse(text);
              const context: InterceptorContext = { requestPayload: processedBody, config, url, method };
              let processedResult = result;
              for (const interceptor of responseInterceptors) {
                processedResult = interceptor(processedResult, context);
              }
              return processedResult;
          } catch (e) {
              throw new Error("Received invalid JSON response from server.");
          }
      } catch (error: any) {
          clearTimeout(timeoutId);
          lastError = error;
          if (error.name === 'AbortError') lastError = new Error(`Request timed out after ${timeout/1000}s`);
          if (attempt === retries || error.isNonRetryable) throw lastError;
          await new Promise(res => setTimeout(res, 1000 * (attempt + 1)));
      }
  }
  throw lastError;
};

export const extractUrlFromContent = (content: string): string => {
    if (!content) return '';
    const mdMatch = content.match(/!\[.*?\]\((.*?)\)/);
    if (mdMatch && mdMatch[1]) return mdMatch[1];
    const dataUrlMatch = content.match(/data:image\/[a-zA-Z]+;base64,[^"'\s)]+/);
    if (dataUrlMatch) return dataUrlMatch[0];
    const httpMatch = content.match(/https?:\/\/[^\s)"]+/);
    if (httpMatch) return httpMatch[0];
    return content.trim();
};
