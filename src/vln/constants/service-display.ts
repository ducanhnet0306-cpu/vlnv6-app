export type ServiceTypeDisplay = number;

export const SERVICE_DISPLAY = {
    OUTSTANDING: 9032, // Noi bat
    HIGHT: 9016, // Cao cap
    PROFESSIONAL: 9008, // Chuyen nghiep
    STANDARD: 9004, // Tieu chuan
    SAVE: 9002, // Tiet kiem
    FREE: 9001, // Hien thi - Mien phi
    HOT: 7016,
    URGENT: 7008,
} as const;

export const getServiceCardDisplay = (types: ServiceTypeDisplay[] = []) => {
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
