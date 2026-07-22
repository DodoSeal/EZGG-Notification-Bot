type AirshipGameVisibility = "PUBLIC" | "UNLISTED" | "PRIVATE";
type AirshipGamePlatforms = "Windows" | "MacOS" | "iOS" | "Android" | "Linux";

interface GameLink {
    interface: "DISCORD",
    url: string
};

export interface AirshipGameVersion {
    version: {
      game: {
        gameVersionId: string;
        gameId: string;
        assetVersionNumber: number;
        codeVersionNumber: number;
        minPlayerVersion: number;
        defaultScene: string;
        active: boolean;
        uploadComplete: boolean;
        creationTime: string;
        packageSlugs: string[];
        platforms: string[];
        deploymentinterface: string;
        publishNumber: number;
        assetFileMetadata: any;
      };
      platform: any;
      settings: any;
    };
};

export interface AirshipOrganizationGame {
    id: string,
    slug: string | null,
    slugProperCase: string | null,
    name: string,
    description: string,
    iconImageId: string,
    organizationId: string,
    createdAt: string,
    visibility: AirshipGameVisibility,
    lastVersionUpdate: string,
    archivedAt: string | null,
    loadingScreenImageId: string | null,
    logoImageId: string | null,
    videoId: string | null,
    links: GameLink[],
    plays: number,
    favorites: number,
    plays24h: number,
    uniquePlays24h: number,
    platforms: AirshipGamePlatforms[]
};

export const AirshipNullOrganization_string = "{\"organization\":null}";
export interface AirshipNullOrganization {
    organization: null
};

export interface AirshipPublicOrganization {
    organization: {
        name: string,
        id: string,
        slug: string | null,
        slugProperCase: string | null,
        description: string,
        iconImageId: string,
        createdAt: string,
        games: AirshipOrganizationGame[]
    }
};

interface AirshipOrganization {
    id: string,
    slug: string,
    slugProperCase: string,
    name: string,
    description: string | null,
    iconImageId: string,
    createdAt: string,
    adminBanned: boolean
}

export interface AirshipGame {
    game: {
        id: string,
        slug: string | null,
        slugProperCase: string | null,
        name: string,
        description: string | null,
        iconImageId: string,
        organizationId: string,
        createdAt: string,
        visibility: "PUBLIC" | "UNLISTED" | "PRIVATE",
        lastVersionUpdate: string,
        archivedAt: string | null,
        loadingScreenImageId: string | null,
        logoImageId: string | null,
        videoId: string | null,
        links: GameLink[],
        plays: number,
        favorites: number,
        plays24h: number,
        uniquePlays24h: number,
        platforms: AirshipGamePlatforms[],
        organization: AirshipOrganization
    }
};

export interface AirshipPackage {
    pkg: {
        id: string,
        slug: string,
        slugProperCase: string,
        name: string,
        description: string,
        iconImageId: string,
        organizationId: string,
        createdAt: string,
        lastVersionUpdate: string,
        archivedAt: string | null,
        platforms: AirshipGamePlatforms[],
        plays: number,
        plays24h: number,
        uniquePlays24h: number,
        organization: AirshipOrganization
    }
};

export interface AirshipPackageVersion {
    version: {
        package: {
            packageVersionId: string,
            packageSlug: string,
            assetVersionNumber: number,
            codeVersionNumber: number,
            active: boolean,
            uploadComplete: boolean,
            creationTime: string,
            publishNumber: number,
            platforms: AirshipGamePlatforms[],
            deploymentType: string,
            assetFileMetadata: {
                [packagePlatform in AirshipGamePlatforms]?: {
                    files: {
                        [fileName: string]: {
                            size: number
                        }
                    },
                    size: number
                }
            }
        };
        platform: {
            playerVersionId: string,
            playerVersion: string,
            active: true,
            creationTime: string
        }
      };
};