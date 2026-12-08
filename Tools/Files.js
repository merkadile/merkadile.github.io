"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");

const ROOT_DIR = path.resolve(__dirname, "..");
const SEASONS_DIR = path.join(ROOT_DIR, "Seasons");
const COLLECTIVE_INFO_PATH = path.join(ROOT_DIR, "Collective Info.json");

async function readJsonFile(filePath) {
    let fileContents;

    try {
        fileContents = await fs.readFile(filePath, "utf8");
    } catch (error) {
        throw new Error(
            `Could not read file "${filePath}": ${error.message}`,
            { cause: error }
        );
    }

    try {
        return JSON.parse(fileContents);
    } catch (error) {
        throw new Error(
            `File "${filePath}" contains invalid JSON: ${error.message}`,
            { cause: error }
        );
    }
}

async function writeJsonFile(filePath, data) {
    //indent the JSON with four spaces so it stays readable when you inspect or edit the files manually
    const jsonText = JSON.stringify(data, null, 4);

    if (jsonText === undefined) {
        throw new Error(
            `Cannot serialize data as JSON for "${filePath}".`
        );
    }

    const tempPath = `${filePath}.${process.pid}.tmp`;

    try {
        //'wx' means create a new file and fail if it already exists rather than accidentally overwriting it
        await fs.writeFile(tempPath, jsonText + "\n", {
            encoding: "utf8",
            flag: "wx"
        });

        await fs.rename(tempPath, filePath);
    } catch (error) {
        try {
            await fs.unlink(tempPath);
        } catch {
            //the temporary file doesn't exist anyway
        }

        throw new Error(
            `Could not save file "${filePath}": ${error.message}`,
            { cause: error }
        );
    }
}

function getSeasonPath(season) {
    if (typeof season !== "string" || season.trim() === "") {
        throw new Error("A season name must be provided.");
    }

    if (
        season !== season.trim() ||
        season === "." ||
        season === ".." ||
        season.includes("/") ||
        season.includes("\\") ||
        path.basename(season) !== season
    ) {
        throw new Error(`Invalid season name: "${season}".`);
    }

    const filename = season.endsWith(".json")
        ? season
        : `${season}.json`;

    return path.join(SEASONS_DIR, filename);
}

/**
 * Loads the shared information for the whole website.
 *
 * Example:
 * const info = await loadCollectiveInfo();
 */
async function loadCollectiveInfo() {
    return readJsonFile(COLLECTIVE_INFO_PATH);
}

/**
 * Saves updated shared information for the whole website.
 *
 * Example:
 * await saveCollectiveInfo(updatedInfo);
 */
async function saveCollectiveInfo(data) {
    return writeJsonFile(COLLECTIVE_INFO_PATH, data);
}

/**
 * Loads a season's JSON data.
 *
 * Example:
 * const seasonData = await loadSeason("Fall 2025");
 */
async function loadSeason(season) {
    const filePath = getSeasonPath(season);
    return readJsonFile(filePath);
}

/**
 * Saves updated data to a season's JSON file.
 *
 * Example:
 * await saveSeason("Fall 2025", updatedData);
 */
async function saveSeason(season, data) {
    const filePath = getSeasonPath(season);
    return writeJsonFile(filePath, data);
}

module.exports = {
    loadCollectiveInfo,
    saveCollectiveInfo,
    loadSeason,
    saveSeason
};