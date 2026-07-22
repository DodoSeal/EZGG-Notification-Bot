import fs from "fs";
import path from "path";
import { AirshipGame, AirshipNullOrganization_string, AirshipOrganizationGame, AirshipPublicOrganization, AirshipGameVersion } from "./AirshipTypes.js";

export type GameUpdateReason = "UPDATE" | "NEW" | "REMOVE" | "RENAME" | "DESCRIPTION" | "ICON";
type OrganizationSaveFile = { games: AirshipOrganizationGame[] };

export interface PolledGameData {
    // Full Game Data
    games: AirshipOrganizationGame[],
    // Games with new versions
    updatedGameIds: string[],
    // Games that were recently created/made public
    newGameIds: string[],
    // Games that were recently deleted/made private
    removedGameIds: string[]
    // Games that have been renamed
    renamedGameIds: string[],
    // Games that have had their description updated
    newDescriptionGameIds: string[],
    // Games that have been given new icons
    newIconGameIds: string[]
};

const organizationGamesApi = "https://api.airship.gg/content/organizations/slug/{orgSlug}/public";
const gameApi = "https://api.airship.gg/content/games/game-id/{gameId}";
const gameVersionApi = "https://api.airship.gg/deployment/game-versions/gameId/{gameId}";
const GCDN_URL_Base = "https://gcdn.airship.gg/game/{gameId}/assets/{versionId}/{platformId}/shared/game";

export function BuildGameCdnUrl(gameId: string, versionId: string, platformId: string): string {
    let finalUrl = `${GCDN_URL_Base}`;
    finalUrl = finalUrl.replace("{gameId}", gameId);
    finalUrl = finalUrl.replace("{versionId}", versionId);
    finalUrl = finalUrl.replace("{platformId}", platformId);

    return finalUrl;
};

export async function FetchGameVersion(gameId: string): Promise<AirshipGameVersion | null> {    
    const request = await fetch(gameVersionApi.replace("{gameId}", gameId), {
        method: "GET"
    });
    const data = await request.text();
    if (data === "{}") {
        return null;
    };

    const result = JSON.parse(data) as AirshipGameVersion;
    return result;
};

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
 * @param gameId An Airship GameId
 * @returns Airship Game information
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

/**
 * @param orgSlug The slug of the organization to lookup
 * @returns An array of discovered GameIds
 */
export function FetchStoredData(orgSlug: string): OrganizationSaveFile {
    const orgDataName = `organizationData/${orgSlug}-games.json`;
    const doesFolderExist = fs.existsSync("organizationData");
    if (!doesFolderExist) {
        fs.mkdirSync("organizationData");
    };

    const doesFileExist = fs.existsSync(orgDataName);
    if (!doesFileExist) {
        fs.writeFileSync(orgDataName, JSON.stringify({ games: [] }));
        return { games: [] };
    };

    const rawData = fs.readFileSync(orgDataName, "utf-8");
    if (rawData === "") return { games: [] };

    const parsedData = JSON.parse(rawData) as OrganizationSaveFile;
    return parsedData;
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

    const gamesList: AirshipOrganizationGame[] = [];
    for (let game of data.organization.games) {
        gamesList.push(game);
    };

    const finalData: OrganizationSaveFile = {
        games: gamesList
    };

    fs.writeFileSync(orgDataName, JSON.stringify(finalData));
};

export async function PollData(): Promise<PolledGameData> {
    const updatedGameIds: string[] = [];
    const newGameIds: string[] = [];
    const removedGameIds: string[] = [];
    const renamedGameIds: string[] = [];
    const newDescriptionGameIds: string[] = [];
    const newIconGameIds: string[] = [];

    const fetchedData = await FetchOrganizationGames("easy");
    const storedData = FetchStoredData("easy");
    if (!fetchedData) return { games: [], updatedGameIds, newGameIds, removedGameIds, renamedGameIds, newDescriptionGameIds, newIconGameIds };

    for (let fetchedGame of fetchedData.organization.games) {
        // Check if the game isn't stored, meaning it was added
        const storedGameIds = storedData.games.map((game) => game.id);

        if (storedGameIds.includes(fetchedGame.id) === false) {
            newGameIds.push(fetchedGame.id);
        };

        for (let storedGame of storedData.games) {
            // Check if the game was stored but now missing, meaning it was removed
            const fetchedGameIds = fetchedData.organization.games.map((game) => game.id);
            
            if (fetchedGameIds.includes(storedGame.id) === false && removedGameIds.includes(storedGame.id) === false) {
                removedGameIds.push(storedGame.id);
            };

            // Make sure we are reading the same game lol
            if (fetchedGame.id !== storedGame.id) continue;

            // Check if the game has a new version
            if (fetchedGame.lastVersionUpdate !== storedGame.lastVersionUpdate) {
                updatedGameIds.push(fetchedGame.id);
            };

            // Check if the game name has updated
            if (fetchedGame.name !== storedGame.name) {
                renamedGameIds.push(fetchedGame.id);
            };

            // Check if the game description has updated
            if (fetchedGame.description !== storedGame.description) {
                newDescriptionGameIds.push(fetchedGame.id);
            };

            // Check if the game icon has been updated
            if (fetchedGame.iconImageId !== storedGame.iconImageId) {
                newIconGameIds.push(fetchedGame.id);
            };
        };
    };

    StoreDiscoveredGames("easy", fetchedData);

    return {
        games: fetchedData.organization.games,
        updatedGameIds,
        newGameIds,
        removedGameIds,
        renamedGameIds,
        newDescriptionGameIds,
        newIconGameIds
    };
};