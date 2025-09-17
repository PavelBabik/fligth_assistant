import express from "express";
import {answerWithRags, buildVectorStoreFromUrl} from "./rag";
import {searchFlights} from "./serpapi";
import "dotenv/config";

const app = express();

app.use(express.json())

const guideUrl = process.env.GUIDE_URL;

buildVectorStoreFromUrl(guideUrl ? guideUrl : 'https://airport.wroclaw.pl/pasazer/odlatuje/poradnik-przed-odlotem/')
    .then(() => console.log('RAG store is ready!'))
    .catch(error => console.error('RAG init error ', error));

app.post("api/flights", async (req: any, res: any) => {
    try {
        const {from, to, date, returnDate, adults} = req.body;
        const data = searchFlights({from, to, date, returnDate, adults})
        res.json({ok: true, data})
    } catch (e: any) {
        res.status(500).json({ok: false, error: e.message})
    }
})

app.post("api/ask", async (req: any, res: any) => {
    try {
        const {question} = req.body;
        const data = answerWithRags(question)
        res.json({ok: true, data})
    } catch (e: any) {
        res.status(500).json({ok: false, error: e.message})
    }
})

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Server running on port ${port}`))