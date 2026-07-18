type AirshipGameVisibility = "PUBLIC" | "UNLISTED" | "PRIVATE";
type AirshipGamePlatforms = "Windows" | "MacOS" | "iOS" | "Android" | "Linux";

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
    links: [], // TODO: AirshipGameLink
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