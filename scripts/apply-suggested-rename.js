const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '../src/vln/assets/icons/logo');

const suggested = {
    'cac-nganh-khac.svg': '179',
    'cat-toc-goi-dau.svg': '184',
    'cong-nhan-dien-dien-tu.svg': '4007',
    'cong-nhan-thuc-pham-do-uong.svg': '4006',
    'dau-bep.svg': '18',
    'giup-viec.svg': '182',
    'kho-dong-goi.svg': '3076',
    'ky-su-xay-dung.svg': '3102',
    'lao-dong-pho-thong.svg': '180',
    'marketing.svg': '2583',
    'nhan-vien-thoi-vụ.svg': '3100',
    'phuc-vu.svg': '3100',
    'QC-QA.svg': '3079',
    'shipper.svg': '17',
    'tho-dien-nuoc.svg': '181',
    'tho-nail.svg': '3067',
    'tho-oto-xe-may.svg': '3073'
};

const files = fs.readdirSync(dir);
let renamed = 0;
const conflicts = [];

for (const [fileName, id] of Object.entries(suggested)) {
    const srcPath = path.join(dir, fileName);
    if (!fs.existsSync(srcPath)) {
        console.warn('Source file not found:', fileName);
        continue;
    }
    const ext = path.extname(fileName) || '.svg';
    const destPath = path.join(dir, id + ext);
    if (fs.existsSync(destPath)) {
        conflicts.push({ file: fileName, dest: path.basename(destPath) });
        continue;
    }
    fs.renameSync(srcPath, destPath);
    console.log('Renamed suggested:', fileName, '->', path.basename(destPath));
    renamed++;
}

console.log('Renamed suggested files:', renamed);
if (conflicts.length) {
    console.warn('Conflicts:');
    console.table(conflicts);
}
console.log('Done.');
