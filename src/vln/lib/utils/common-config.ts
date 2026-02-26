import { commonConfigService } from '@/services/common-config-service';
import { CommonConfigResponse } from '@/types/common-config';

let cachedConfig: CommonConfigResponse | null = null;
let fetchingPromise: Promise<CommonConfigResponse | null> | null = null;

async function loadCommonConfig(): Promise<CommonConfigResponse | null> {
    if (cachedConfig) return cachedConfig;
    if (fetchingPromise) return fetchingPromise;

    fetchingPromise = commonConfigService
        .getCommonConfig<CommonConfigResponse>()
        .then((resp) => {
            cachedConfig = resp || null;
            fetchingPromise = null;
            return cachedConfig;
        })
        .catch(() => {
            fetchingPromise = null;
            return null;
        });

    return fetchingPromise;
}


export async function getCommonConfigName(
    prop: keyof CommonConfigResponse | string,
    id?: number | string,
    /** Optional preloaded config to avoid internal network load */
    cfg?: CommonConfigResponse | null,
): Promise<string | undefined> {
    if (id === undefined || id === null) return Promise.resolve(undefined);

    const configToUse = cfg ?? (await loadCommonConfig());
    if (!configToUse) return Promise.resolve(undefined);

    const list = (configToUse as any)[prop] as Array<{ id: number; name: string }> | undefined;
    if (!Array.isArray(list)) return Promise.resolve(undefined);

    const targetId = typeof id === 'string' ? Number(id) : id;
    const found = list.find((it) => Number(it?.id) === Number(targetId));
    return Promise.resolve(found ? found.name : undefined);
}

export default getCommonConfigName;
