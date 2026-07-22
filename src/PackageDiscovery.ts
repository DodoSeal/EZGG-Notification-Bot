import fs from "fs";
import path from "path";
import { AirshipPackage, AirshipPackageVersion } from "./AirshipTypes.js";

export type PackageUpdateReason = "UPDATE" | "NEW" | "REMOVE" | "RENAME" | "DESCRIPTION" | "ICON";
type PackageSaveFile = { packages: AirshipPackage[] };

const packageVersionApi = "https://api.airship.gg/deployment/package-versions/packageSlug/{packageId}";
const GCDN_URL_Base = "https://gcdn.airship.gg/package/{packageId}/assets/{versionId}/{platformId}/client/package";

export function BuildPackageCdnUrl(gameId: string, versionId: string, platformId: string): string {
    let finalUrl = `${GCDN_URL_Base}`;
    finalUrl = finalUrl.replace("{gameId}", gameId);
    finalUrl = finalUrl.replace("{versionId}", versionId);
    finalUrl = finalUrl.replace("{platformId}", platformId);

    return finalUrl;
};

export async function FetchPackageVersion(packageId: string): Promise<AirshipPackageVersion | null> {    
    const request = await fetch(packageVersionApi.replace("{packageId}", packageId), {
        method: "GET"
    });
    const data = await request.text();
    if (data === "{}") {
        return null;
    };

    const result = JSON.parse(data) as AirshipPackageVersion;
    return result;
};