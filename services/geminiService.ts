
import { MODEL_REGISTRY, getModelConfig, saveModelConfig, registerCustomModel } from "./mode/config";
import type { ModelConfig } from "./mode/types";
import { IMAGE_HANDLERS, BananaHandler, Flux2Handler } from "./mode/image/configurations";
import { VIDEO_HANDLERS, Sora2Handler, ViduHandler, Grok3Handler } from "./mode/video/configurations";
import { constructUrl, fetchThirdParty } from "./mode/network";

// Re-export for UI
export { MODEL_REGISTRY, getModelConfig, saveModelConfig, ModelConfig, registerCustomModel };

export interface NodeBreakdownItem {
  type: 'scene' | 'character' | 'element';
  title: string;
  prompt: string;
}

export const generateNodeBreakdown = async (input: string, modelName: string = 'Gemini 2.0 Flash'): Promise<NodeBreakdownItem[]> => {
  const config = getModelConfig(modelName);
  if (!config.key) return [];

  const prompt = `请阅读这段内容，提取其中的场景画面和主体人物描述。

内容是故事，就从故事中提取场景画面和角色样貌描述。
内容是描述，就从描述中提取各个视觉元素。

规则：
- 每个提取单元用 [类型：名称] 描述 的格式
- 场景用"场景"，人物用"人物"，其他用"元素"
- 最多提取 6 个
- 故事还是那个故事，不要改写原文
- 主体描述要跟场景结合

示例：
原始内容："阿明站在月光下的古城墙上，眺望远方的篝火。"
[场景：古城墙] 月光下的古城墙，墙面爬满藤蔓，远处篝火映照
[人物：阿明] 少年穿着破旧斗篷站在城墙下，抬头望星，神情坚毅

原始内容：
"${input}"`;

  try {
    const payload = { model: config.modelId, messages: [{ role: 'user', content: prompt }] };
    const url = constructUrl(config.baseUrl, config.endpoint);
    const res = await fetchThirdParty(url, 'POST', payload, config);
    const text = res.choices?.[0]?.message?.content || '';
    const items: NodeBreakdownItem[] = [];
    const regex = /\[(场景|人物|元素)[：:]\s*([^\]]+)\]\s*([^\n]*)/g;
    let match;
    while ((match = regex.exec(text)) !== null && items.length < 6) {
      const typeLabel = match[1];
      const title = match[2].trim();
      const desc = match[3]?.trim() || '';
      if (!title && !desc) continue;
      const promptText = desc ? `${title}，${desc}` : title;
      const type: NodeBreakdownItem['type'] = typeLabel === '人物' ? 'character' : (typeLabel === '场景' ? 'scene' : 'element');
      items.push({ type, title, prompt: promptText });
    }
    return items;
  } catch (e) {
    console.error('generateNodeBreakdown failed:', e);
    return [];
  }
};

// --- Generators ---

export const generateCreativeDescription = async (input: string, modelName: string = 'Gemini 2.0 Flash', targetMode?: 'image' | 'video'): Promise<string> => {
  const config = getModelConfig(modelName);
  if (!config.key) return input;
  const prompt = input;
  try {
     const payload = { model: config.modelId, messages: [{ role: 'user', content: prompt }] };
     const url = constructUrl(config.baseUrl, config.endpoint);
     const res = await fetchThirdParty(url, 'POST', payload, config);
     return res.choices?.[0]?.message?.content || input;
  } catch (e) {
    return input;
  }
};

export const generateImage = async (
    prompt: string, 
    aspectRatio: string = "1:1", 
    modelName: string = "BananaPro", 
    resolution: string = "1k", 
    count: number = 1,
    inputImages: string[] = [],
    promptOptimize: boolean = false
): Promise<string[]> => {
  let handler = IMAGE_HANDLERS[modelName];
  
  // Fallback for custom models
  if (!handler) {
      const def = MODEL_REGISTRY[modelName];
      if (def) {
          if (def.type === 'CHAT') handler = BananaHandler;
          else handler = Flux2Handler; // Default to Generic Image Gen
      }
  }
  
  if (!handler) handler = IMAGE_HANDLERS['BananaPro'];

  const config = getModelConfig(modelName);
  
  try {
      const result = await handler.generate(config, prompt, { aspectRatio, resolution, inputImages, count, promptOptimize });
      return Array.isArray(result) ? result : [result];
  } catch (e) {
    console.error(`Error generating image with ${modelName}`, e);
    throw e;
  }
};

export const generateVideo = async (
    prompt: string, 
    inputImages: string[] = [], 
    aspectRatio: string = "16:9", 
    modelName: string = "Sora 2", 
    resolution: string = "720p", 
    duration: string = "5s",
    count: number = 1,
    promptOptimize: boolean = false,
    mode: string = 'plot',
    onProgress?: (p: number) => void
): Promise<string[]> => {
    let handler = VIDEO_HANDLERS[modelName];
    
    // Fallback for custom models not in VIDEO_HANDLERS
    if (!handler) {
        const def = MODEL_REGISTRY[modelName];
        if (def) {
            if (def.type === 'VIDEO_GEN_FORM') handler = Sora2Handler;
            else if (def.type === 'VIDEO_GEN_VIDU') handler = ViduHandler;
            else handler = Grok3Handler; // Closest to a fallback (simple POST + poll)
        }
    }

    if (!handler) handler = VIDEO_HANDLERS['Sora 2'];

    const config = getModelConfig(modelName);
    
    try {
        const result = await handler.generate(config, prompt, { 
            aspectRatio, resolution, duration, inputImages, mode, count, promptOptimize, onProgress 
        });
        return Array.isArray(result) ? result : [result];
    } catch (e) {
        console.error(`Error generating video with ${modelName}`, e);
        throw e;
    }
};
