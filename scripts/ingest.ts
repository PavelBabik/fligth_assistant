import {buildVectorStoreFromUrl} from "../src/rag";

(async () => {
    const url = process.env.GUIDE_URL ?? 'https://airport.wroclaw.pl/pasazer/odlatuje/poradnik-przed-odlotem/';
    await buildVectorStoreFromUrl(url);
    console.log('Guide ingested!')
})()