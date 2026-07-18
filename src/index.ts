import * as  Discord from "discord.js";
import { Client, Events } from "discord.js";

import dotenv from "dotenv";
dotenv.config();

const app = new Client({
    intents: [],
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

// TODO: Bot stuff

app.once(Events.ClientReady, () => {
    console.clear();
    console.log(`Bot is online!`);
});

app.login(process.env.TOKEN);