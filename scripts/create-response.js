import fs from "fs"
import path from "path"

const slug = process.argv[2]

if (!slug) {
    console.error("Usage: npm run response <slug>");
    process.exit(1);
}

const today = new Date().toISOString().split("T")[0];

const content = `---
title:
tags:
responding_to:
content_heading:
references:
date: ${today}
---
`;

const outputDir = path.join(
    process.cwd(),
    "src",
    "notes",
    "responses"
);

const outputFile = path.join(outputDir, `${slug}.md`);

if (fs.existsSync(outputFile)) {
    console.error(`File already exists: ${outputFile}`);
    process.exit(1)
}

fs.mkdirSync(outputDir, { recursive: true})
fs.writeFileSync(outputFile, content);

console.log(`Created ${outputFile}`);
