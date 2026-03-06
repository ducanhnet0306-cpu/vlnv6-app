export const SERVICE_ADDON = {
    PIN: 10016, // Ghim đầu trang
    TREAT: 10008, // Đãi ngộ
    OUTSTANDING: 10004, // Tiêu đề Nổi bật
    HOT: 10002, //Hot
    URGENT: 10001 // Tuyển gấp
};

export type ServiceTypeAddon = (typeof SERVICE_ADDON)[keyof typeof SERVICE_ADDON];

export const getServiceCardAddon = (types: number[] = []) => {
    const hasTreat = types?.includes(SERVICE_ADDON.TREAT);
    const isOutstanding = types?.includes(SERVICE_ADDON.OUTSTANDING);
    const isPin = types?.includes(SERVICE_ADDON.PIN);
    const isHot = types?.includes(SERVICE_ADDON.HOT);
    const isUrgent = types?.includes(SERVICE_ADDON.URGENT);
    return {
        hasTreat,
        isOutstanding,
        isPin,
        isHot,
        isUrgent
    };
};

export const SERVICE_DISPLAY = {
    OUTSTANDING: 9032, // Nổi bật
    HIGHT: 9016, //Cao cấp
    PROFESSIONAL: 9008, //Chuyên nghiêp
    STANDARD: 9004, //Tiểu chuẩn
    SAVE: 9002, //Tiết kiếm
    FREE: 9001 //Hiển thị - Miễn phí
} as const;

export type ServiceTypeDisplay =
    (typeof SERVICE_DISPLAY)[keyof typeof SERVICE_DISPLAY];

const SERVICE_DISPLAY_IDS = new Set<number>(Object.values(SERVICE_DISPLAY));

export const getDisplayServiceTypes = (serviceId?: number, serviceIds: number[] = []) => {
    const displayServiceIds = serviceIds.filter((id) => SERVICE_DISPLAY_IDS.has(id));
    if (typeof serviceId === 'number' && SERVICE_DISPLAY_IDS.has(serviceId) && !displayServiceIds.includes(serviceId)) {
        return [serviceId, ...displayServiceIds];
    }
    return displayServiceIds;
};


export const getServiceCardDisplay = (types: number[] = []) => {
    if (types.includes(SERVICE_DISPLAY.OUTSTANDING)) {
        return {
            background: '#F5FCFF',
            showContact: true,
            isPin: true,
            borderColor: '#084AB9'
        };
    }
    if (types.includes(SERVICE_DISPLAY.HIGHT)) {
        return {
            background: '#F5FCFF',
            showContact: true,
            isPin: false,
            borderColor: '#084AB9'
        };
    }
    if (types.includes(SERVICE_DISPLAY.PROFESSIONAL)) {
        return {
            background: '#F5FCFF',
            showContact: false,
            isPin: false,
            borderColor: '#084AB9'
        };
    }
    if (types.includes(SERVICE_DISPLAY.STANDARD) || types.includes(SERVICE_DISPLAY.SAVE)) {
        return {
            background: '#FFFBF7',
            showContact: false,
            isPin: false,
            borderColor: '#FFC080'
        };
    }
    return {
        background: '#FFFFFF',
        showContact: false,
        isPin: false,
        borderColor: '#E3E3E5'
    };
};
