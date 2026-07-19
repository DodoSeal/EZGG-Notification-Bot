import * as  Discord from "discord.js";
import { Client, Events, GatewayIntentBits } from "discord.js";

import dotenv from "dotenv";
import { RunDataPolling } from "./GameDiscovery.js";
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
                name: "Leaking Easy Games' Projects!",
                url: "https://airship.gg",
                type: Discord.ActivityType.Listening
            }
        ]
    }
});

app.once(Events.ClientReady, () => {
    console.clear();
    console.log(`Bot is online!`);

    RunDataPolling();
});

app.login(process.env.TOKEN);