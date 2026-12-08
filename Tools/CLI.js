"use strict";

const {
    loadCollectiveInfo,
    saveCollectiveInfo,
    loadSeason,
    saveSeason
} = require("./Files.js");

function parseArguments(args) {
    const options = {};

    for (let i = 0; i < args.length; i++) {
        const arg = args[i];

        if (arg.startsWith("--")) {
            const name = arg.slice(2);
            const value = args[i + 1];

            if (value === undefined || value.startsWith("--"))
                throw new Error(`Missing value for --${name}`)
            ;

            options[name] = value;
            i++;
        }
    }

    return options;
}

async function main() {
    const args = process.argv.slice(2);

    const command = args[0];
    const action = args[1];
    const options = parseArguments(args.slice(2));

    //const collectiveInfo = await loadCollectiveInfo();
    //await saveCollectiveInfo(collectiveInfo);
    //const seasonData = await loadSeason("Fall 2026");
    //await saveSeason("Fall 2026", seasonData);
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});