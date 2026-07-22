import * as  Discord from "discord.js";
import { Client, Events, GatewayIntentBits, EmbedBuilder, Colors, ActionRowBuilder, ButtonBuilder } from "discord.js";

import dotenv from "dotenv";
import { BuildGameCdnUrl, FetchAirshipGame, FetchGameVersion, GameUpdateReason, PollData, PolledGameData } from "./GameDiscovery.js";
dotenv.config();

const app = new Client({
    intents: [
        GatewayIntentBits.Guilds
    ],
    partials: [],
    presence: {
        status: "dnd",
        activities: [
            {
                name: "Easy Games",
                url: "https://airship.gg",
                type: Discord.ActivityType.Listening
            }
        ]
    }
});

async function GenerateGameUpdateMessage(reason: GameUpdateReason, gameId: string, notifyRole?: Discord.Role): Promise<Discord.MessageCreateOptions> {
    const gameData = await FetchAirshipGame(gameId);
    if (!gameData) {
        return {
            embeds: [
                new EmbedBuilder()
                    .setTitle("Error fetching game...")
                    .setDescription(`**GameId:** \`${gameId}\``)
                    .setColor(Colors.DarkRed)
                    .setFooter({ text: "Bot made by DodoSeal :D" })
            ]
        };
    };

    const gameName = gameData.game.name;
    const gameIconId = gameData.game.iconImageId;
    const organizationName = gameData.game.organization.name;
    const gameVersion = await FetchGameVersion(gameId);

    const actionRow = new ActionRowBuilder<ButtonBuilder>();
    const gamePageButton = new ButtonBuilder()
        .setStyle(Discord.ButtonStyle.Link)
        .setURL(`https://airship.gg/g/${gameId}`)
        .setLabel(`Play Game`)
        .setEmoji(`🎮`);

    actionRow.addComponents(gamePageButton);
    
    if (gameVersion) {
        const bundleDownloadButton = new ButtonBuilder()
            .setStyle(Discord.ButtonStyle.Link)
            .setURL(BuildGameCdnUrl(gameId, `${gameVersion.version.game.assetVersionNumber}`, "Windows"))
            .setLabel(`Download Latest Game Bundle`)
            .setEmoji(`☁️`);

        actionRow.addComponents(bundleDownloadButton);
    };

    const embedImageUrl = `https://cdn.airship.gg/images/${gameIconId}`;
    let embedTitle = "";
    let embedExtraData = "";
    let embedColor: Discord.ColorResolvable;

    switch(reason) {
        case "UPDATE":
            embedTitle = "Airship Alert - Game Update";
            embedColor = Colors.Blue;
            break;
        case "NEW":
            embedTitle = "Airship Alert - New Game";
            embedColor = Colors.Green;
            break;
        case "REMOVE":
            embedTitle = "Airship Alert - Game Removed";
            embedColor = Colors.Red;
            break;
        case "RENAME":
            embedTitle = "Airship Alert - Game Renamed";
            embedColor = Colors.Purple;
            break;
        case "DESCRIPTION":
            embedTitle = "Airship Alert - Game Description Updated";
            embedColor = Colors.Purple;
            break;
        case "ICON":
            embedTitle = "Airship Alert - Game Icon Updated";
            embedColor = Colors.Purple;
            break;
    };

    return {
        content: `${notifyRole?.toString()}`,
        embeds: [
            new EmbedBuilder()
                .setTitle(embedTitle)
                .setColor(embedColor)
                .setDescription(`**Name:** \`${gameName}\`\n**Developer:** \`${organizationName}\`\n**Visibility:** \`${gameData.game.visibility}\`\n**GameId:** \`${gameId}\`\n\n${embedExtraData}`)
                .setImage(embedImageUrl)
                .setFooter({ text: "Bot made by DodoSeal :D" })
        ],
        components: [ actionRow ]
    };
};

async function SendNotifications(newData: PolledGameData, leaksChannel: Discord.TextChannel, leaksRole: Discord.Role) {
    for (let gameId of newData.updatedGameIds) {
        const message = await leaksChannel.send(await GenerateGameUpdateMessage("UPDATE", gameId, leaksRole));
        message.crosspost();
    };

    for (let gameId of newData.newGameIds) {
        const message = await leaksChannel.send(await GenerateGameUpdateMessage("NEW", gameId, leaksRole));
        message.crosspost();
    };

    for (let gameId of newData.removedGameIds) {
        const message = await leaksChannel.send(await GenerateGameUpdateMessage("REMOVE", gameId, leaksRole));
        message.crosspost();
    };

    for (let gameId of newData.newDescriptionGameIds) {
        const message = await leaksChannel.send(await GenerateGameUpdateMessage("DESCRIPTION", gameId, leaksRole));
        message.crosspost();
    };

    for (let gameId of newData.newIconGameIds) {
        const message = await leaksChannel.send(await GenerateGameUpdateMessage("ICON", gameId, leaksRole));
        message.crosspost();
    };
};

app.once(Events.ClientReady, async () => {
    console.clear();
    console.log(`Bot is online!`);

    const minuteInMs = 60000;
    let newData = await PollData();

    const leaksGuild = app.guilds.cache.get(process.env.LEAKS_GUILD_ID!);
    const leaksRole = leaksGuild!.roles.cache.get(process.env.LEAKS_ROLE_ID!);
    const leaksChannel = app.channels.cache.get(process.env.LEAKS_CHANNEL_ID!) as Discord.TextChannel;

    await SendNotifications(newData, leaksChannel, leaksRole!);

    setInterval(async () => {
        newData = await PollData();
        await SendNotifications(newData, leaksChannel, leaksRole!);

    }, minuteInMs * 5); // Run every 5 minutes :D
});

app.login(process.env.TOKEN);