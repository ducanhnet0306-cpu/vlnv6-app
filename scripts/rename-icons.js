const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, '../src/vln/assets/icons/logo');

const jobMap = {
    14: "Bán hàng tại quầy",
    15: "Bảo vệ",
    4000: "Bốc vác",
    4009: "Buồng phòng",
    179: "Các ngành nghề khác",
    184: "Cắt tóc, gội đầu",
    12: "Chăm sóc khách hàng",
    3037: "Công nhân",
    4004: "Công nhân dệt may",
    4007: "Công nhân điện và điện tử",
    4005: "Công nhân thời vụ",
    4006: "Công nhân thực phẩm và đồ uống",
    18: "Đầu bếp",
    17: "Giao chở hàng",
    13: "Giáo viên",
    182: "Giúp việc, tạp vụ",
    8: "Hành chính nhân sự",
    5: "Kế toán",
    3076: "Kho, đóng gói",
    11: "Kinh doanh",
    180: "Lao động phổ thông khác",
    3072: "Lễ tân",
    185: "Nhân viên massage",
    3100: "Nhân viên phục vụ",
    3074: "PG",
    3070: "Pha chế",
    4003: "Phụ bếp",
    4001: "Phụ xe",
    3069: "Spa",
    183: "Tài xế, lái xe",
    3071: "Telesale",
    3017: "Thợ cơ khí",
    181: "Thợ điện nước",
    3067: "Thợ làm nails",
    16: "Thợ may",
    3068: "Thợ mộc",
    3073: "Thợ ô tô, xe máy",
    4002: "Thợ sơn",
    3018: "Thợ xây dựng",
    3066: "Thu ngân",
    7: "Trình dược viên",
    9: "Công nghệ thông tin",
    3077: "IT Phần mềm",
    3102: "Kỹ sư xây dựng, cơ khí",
    3078: "Logistics",
    19: "Nhân viên khách sạn",
    2583: "Nhân viên marketing",
    3079: "QA/QC",
    4: "Quản lý",
    3080: "Thiết kế",
    10: "Thợ in",
    3075: "Thư ký",
    2581: "Việc bán thời gian",
    3081: "Xuất nhập khẩu"
};

function slugify(text) {
    return text
        .toString()
        .normalize('NFKD') // separate accents
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

const labelToId = {};
for (const id of Object.keys(jobMap)) {
    const label = jobMap[id];
    labelToId[slugify(label)] = id;
}

console.log('Label->id map size:', Object.keys(labelToId).length);

const files = fs.readdirSync(dir);
console.log('Found files:', files.length);

const conflicts = [];
let renamed = 0;

for (const file of files) {
    const ext = path.extname(file);
    const name = path.basename(file, ext);
    const key = slugify(name);
    const id = labelToId[key];
    if (!id) {
        // Try some heuristics: replace _ with -, remove multiple dashes, try lowercase straight
        const altKey = name.toLowerCase().replace(/[_\s]+/g, '-').normalize('NFKD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9\-]/g, '').replace(/(^-|-$)/g, '');
        const altId = labelToId[altKey];
        if (altId) {
            const src = path.join(dir, file);
            const dest = path.join(dir, altId + ext);
            if (fs.existsSync(dest)) {
                conflicts.push({ file, dest: path.basename(dest) });
                continue;
            }
            fs.renameSync(src, dest);
            console.log('Renamed (alt):', file, '->', path.basename(dest));
            renamed++;
            continue;
        }
        console.warn('No mapping for file:', file, 'slug:', key);
        continue;
    }
    const src = path.join(dir, file);
    const dest = path.join(dir, id + ext);
    if (fs.existsSync(dest)) {
        conflicts.push({ file, dest: path.basename(dest) });
        continue;
    }
    fs.renameSync(src, dest);
    console.log('Renamed:', file, '->', id + ext);
    renamed++;
}

console.log('Renamed files:', renamed);
if (conflicts.length) {
    console.warn('Conflicts:');
    console.table(conflicts);
}
console.log('Done.');
