import * as  Discord from "discord.js";
import { Client, Events, GatewayIntentBits } from "discord.js";

import dotenv from "dotenv";
import { PollData } from "./GameDiscovery.js";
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

app.once(Events.ClientReady, async () => {
    console.clear();
    console.log(`Bot is online!`);

    const minuteInMs = 60000;
    let newData = await PollData();

    console.log(newData);

    // if (newData.length !== 0) {
    //     console.log("NEW DATA!");
    // };

    // setInterval(async () => {
    //     newData = await PollData();

    //     if (newData.length !== 0) {
    //         console.log("NEW DATA!");
    //     };

    // }, minuteInMs * 30); // Run every 30 minutes :D
});

app.login(process.env.TOKEN);