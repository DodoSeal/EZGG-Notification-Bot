import fs from "fs";
import path from "path";
import { AirshipGame, AirshipNullOrganization_string, AirshipPublicOrganization } from "./AirshipTypes.js";

const organizationGamesApi = "https://api.airship.gg/content/organizations/slug/{orgSlug}/public";
const gameApi = "https://api.airship.gg/content/games/game-id/{gameId}";

/**
 * @param orgSlug The slug of the organization to lookup
 */
export async function FetchOrganizationGames(orgSlug: string): Promise<AirshipPublicOrganization | null> {
    const request = await fetch(organizationGamesApi.replace("{orgSlug}", orgSlug), {
        method: "GET"
    });
    const raw = await request.text();
    if (raw === "{}" || raw === AirshipNullOrganization_string) {
        return null;
    };

    const data = JSON.parse(raw) as AirshipPublicOrganization;
    return data;
};

/**
 * 
 * @param gameId An Airship GameId
 */
export async function FetchAirshipGame(gameId: string): Promise<AirshipGame | null> {
    const request = await fetch(gameApi.replace("{gameId}", gameId), {
        method: "GET"
    });
    const raw = await request.text();
    if (raw === "{}" || raw === AirshipNullOrganization_string) {
        return null;
    };

    const data = JSON.parse(raw) as AirshipGame;
    return data;
};

export function FetchGameIdsFromOrganization(data: AirshipPublicOrganization): string[] {
    const orgGames = data.organization.games;
    const finalData: string[] = [];

    for (let game of orgGames) {
        finalData.push(game.id);
    };

    return finalData;
};

/**
 * @param orgSlug The slug of the organization to lookup
 * @returns An array of discovered GameIds
 */
export function FetchStoredData(orgSlug: string): string[] {
    const orgDataName = `organizationData/${orgSlug}-games.json`;
    const doesFolderExist = fs.existsSync("organizationData");
    if (!doesFolderExist) {
        fs.mkdirSync("organizationData");
    };

    const doesFileExist = fs.existsSync(orgDataName);
    if (!doesFileExist) {
        fs.writeFileSync(orgDataName, AirshipNullOrganization_string);
        return [];
    };

    const orgRawData = fs.readFileSync(orgDataName, "utf-8");
    if (orgRawData === AirshipNullOrganization_string || orgRawData === "") return [];

    const orgData = JSON.parse(orgRawData) as AirshipPublicOrganization;
    const finalData = FetchGameIdsFromOrganization(orgData);

    return finalData;
};

/**
 * @param orgSlug The slug of an organization
 * @param data The organization data
 */
export function StoreDiscoveredGames(orgSlug: string, data: AirshipPublicOrganization) {
    const orgDataName = `organizationData/${orgSlug}-games.json`;
    const doesFolderExist = fs.existsSync("organizationData");
    if (!doesFolderExist) {
        fs.mkdirSync("organizationData");
    };

    fs.writeFileSync(orgDataName, JSON.stringify(data));
};

export function RunDataPolling() {
    const minuteInMs = 60000;

    setInterval(async () => {
        const fetchedData = await FetchOrganizationGames("easy");
        if (!fetchedData) return;

        const currentGames = FetchStoredData("easy");
        const fetchedGames = FetchGameIdsFromOrganization(fetchedData);

        for (let gameId of fetchedGames) {
            if (currentGames.includes(gameId) === false) {
                currentGames.push(gameId);
            };
        };

        // TODO: Make this store an array of gameIds
        StoreDiscoveredGames("easy", fetchedData);

    }, minuteInMs * 30); // Run every 30 minutes :D
};