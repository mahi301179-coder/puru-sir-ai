const fs = require('fs');
const path = require('path');

const baseDir = path.join('c:', 'Users', 'hp', 'Desktop', 'Puru Sir.AI', 'puru-sir-ai', 'public', 'ncert');

const classes = [6, 7, 8, 9, 10];
const subjects = ['science', 'math'];

for (const c of classes) {
    for (const s of subjects) {
        const dir = path.join(baseDir, `class${c}`, s);
        fs.mkdirSync(dir, { recursive: true });
        // Create 3 dummy chapters
        for (let i = 1; i <= 3; i++) {
            fs.writeFileSync(path.join(dir, `chapter${i}.txt`), `This is placeholder text for Class ${c} ${s} Chapter ${i}.\n\nPlease replace this file's contents with the actual NCERT text.`);
        }
    }
}

const higherClasses = [11, 12];
const higherSubjects = ['physics', 'chemistry', 'biology', 'maths'];

for (const c of higherClasses) {
    for (const s of higherSubjects) {
        const dir = path.join(baseDir, `class${c}`, s);
        fs.mkdirSync(dir, { recursive: true });
        // Create 3 dummy chapters
        for (let i = 1; i <= 3; i++) {
             fs.writeFileSync(path.join(dir, `chapter${i}.txt`), `This is placeholder text for Class ${c} ${s} Chapter ${i}.\n\nPlease replace this file's contents with the actual NCERT text.`);
        }
    }
}

console.log('Successfully generated nested placeholder files');
