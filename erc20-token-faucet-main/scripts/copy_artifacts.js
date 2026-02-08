const fs = require('fs');
const path = require('path');

const source = path.join(__dirname, '..', 'artifacts', 'contracts');
const dest = path.join(__dirname, '..', 'frontend', 'src', 'artifacts', 'contracts');

function copyDir(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    const entries = fs.readdirSync(src, { withFileTypes: true });

    for (let entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);

        if (entry.isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            console.log(`Copying ${entry.name} to ${destPath}`);
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

console.log("Copying artifacts...");
if (fs.existsSync(source)) {
    copyDir(source, dest);
    console.log("Artifacts copied successfully.");
} else {
    console.error(`Source directory ${source} does not exist. Did you compile?`);
    process.exit(1);
}
