import { ModelConfig } from "../types";
import { fetchThirdParty, constructUrl } from "../network";

// Duration → num_frames mapping at 24fps (must satisfy 8n+1, max 441)
const DURATION_TO_FRAMES: Record<string, number> = {
    '3s': 81,  '4s': 81,  '5s': 121,  '6s': 161,
    '7s': 161, '8s': 161, '10s': 241, '15s': 361,
    '18s': 441, '20s': 441, '25s': 441
};
const DEFAULT_FRAME_RATE = 24;

// Aspect ratio → width/height (base ~720p height)
const ASPECT_SIZE_MAP: Record<string, { w: number; h: number }> = {
    '16:9': { w: 1152, h: 768 },
    '9:16': { w: 768, h: 1152 },
    '1:1':  { w: 1024, h: 1024 },
    '4:3':  { w: 1024, h: 768 },
    '3:4':  { w: 768, h: 1024 },
    '21:9': { w: 1344, h: 768 },
    '9:21': { w: 768, h: 1344 },
};

export const generateAgnesVideo = async (
    config: ModelConfig,
    prompt: string,
    aspectRatio: string,
    resolution: string,
    duration: string,
    inputImages: string[],
    mode: string,
    onProgress?: (p: number) => void
): Promise<string> => {
    const targetUrl = constructUrl(config.baseUrl, config.endpoint || '/v1/videos');

    // 1. Determine width/height from aspect ratio + resolution
    const baseSize = ASPECT_SIZE_MAP[aspectRatio] || ASPECT_SIZE_MAP['16:9']!;
    const isHD = (resolution || '720p').toLowerCase() === '1080p';
    const scale = isHD ? 1.5 : 1.0;
    let width = Math.round(baseSize.w * scale);
    let height = Math.round(baseSize.h * scale);
    width = Math.min(width, 2048);
    height = Math.min(height, 2048);

    // 2. Duration → num_frames
    const numFrames = DURATION_TO_FRAMES[duration] || (() => {
        const durationSec = parseInt(duration.replace('s', '')) || 5;
        const estimated = Math.round(durationSec * DEFAULT_FRAME_RATE);
        const clamped = Math.max(81, Math.min(441, estimated));
        return Math.floor((clamped - 1) / 8) * 8 + 1;
    })();

    // 3. Build payload
    const payload: any = {
        model: config.modelId,
        prompt: prompt,
        width: width,
        height: height,
        num_frames: numFrames,
        frame_rate: DEFAULT_FRAME_RATE,
    };

    // 4. Handle images
    // Agnes API: single image → top-level "image" field (string)
    // Multiple images → extra_body.image (array) + optional extra_body.mode="keyframes"
    if (inputImages.length > 0) {
        if (inputImages.length === 1) {
            payload.image = inputImages[0];
        } else {
            payload.extra_body = {
                image: inputImages,
            };
            if (mode === 'start_end') {
                payload.extra_body.mode = 'keyframes';
            }
        }
    }

    // 5. Submit
    const res = await fetchThirdParty(targetUrl, 'POST', payload, config, { timeout: 120000 });

    // 6. Extract taskId + videoId
    const taskId = res.id || res.task_id || res.data?.id || res.data?.task_id;
    const videoId = res.videoId || res.video_id || res.data?.videoId || res.data?.video_id;
    if (!taskId) {
        throw new Error(`No Task ID returned from Agnes: ${JSON.stringify(res)}`);
    }

    // 7. Poll for completion
    const pollTemplate = config.queryEndpoint
        ? constructUrl(config.baseUrl, config.queryEndpoint)
        : `${targetUrl}/${taskId}`;

    let attempts = 0;
    while (attempts < 120) {
        await new Promise(r => setTimeout(r, 5000));

        let pollUrl = pollTemplate
            .replace('{id}', taskId)
            .replace('{task_id}', taskId)
            .replace('{video_id}', videoId || taskId);

        try {
            const check = await fetchThirdParty(pollUrl, 'GET', null, config, { timeout: 10000 });

            // Report real progress from API
            const apiProgress = check.progress ?? check.data?.progress;
            if (typeof apiProgress === 'number' && onProgress) {
                onProgress(Math.min(100, Math.max(0, Math.round(apiProgress))));
            }

            const rawStatus = check.status || check.data?.status || check.state || '';
            const status = rawStatus.toString().toLowerCase();

            if (['completed', 'succeeded', 'success', 'ok', 'finish', 'finished'].includes(status)) {
                // Agnes returns the MP4 URL in `remixed_from_video_id` (despite the name)
                if (check.remixed_from_video_id) return check.remixed_from_video_id;
                if (check.data?.remixed_from_video_id) return check.data.remixed_from_video_id;
                if (check.video_url) return check.video_url;
                if (check.data?.video_url) return check.data.video_url;
                if (check.url) return check.url;
                if (check.output?.url) return check.output.url;
                if (check.data?.url) return check.data.url;
                if (check.data?.video?.url) return check.data.video.url;
                if (check.result?.url) return check.result.url;

                throw new Error(`Agnes video completed but no URL found: ${JSON.stringify(check)}`);
            } else if (['failed', 'failure', 'error', 'cancelled', 'canceled'].includes(status)) {
                const msg = check.fail_reason || check.error?.message || check.error || check.data?.error || 'Unknown error';
                throw new Error(`Agnes video failed: ${msg}`);
            }
        } catch (e: any) {
            if (e?.status === 404) {
                if (attempts++ > 110) throw e;
                continue;
            }
            throw e;
        }
        attempts++;
    }

    throw new Error("Agnes video generation timed out");
};
