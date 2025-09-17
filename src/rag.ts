import {MemoryVectorStore} from "langchain/vectorstores/memory";
import {RecursiveCharacterTextSplitter} from "langchain/text_splitter"
import {CheerioWebBaseLoader} from "@langchain/community/document_loaders/web/cheerio";
import {ChatPromptTemplate} from "@langchain/core/prompts";
import {Document} from "@langchain/core/documents";
import {chat, embeddings} from "./llm";

let store: MemoryVectorStore | null = null;

export const buildVectorStoreFromUrl = async (url: string) => {
    const loader = new CheerioWebBaseLoader(url);
    const docs = await loader.load();

    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 800,
        chunkOverlap: 120
    });

    const chunks = await splitter.splitDocuments(docs);

    store = await MemoryVectorStore.fromDocuments(chunks, embeddings);
    return store;
}

export const answerWithRags = async (query: string) => {
    if (!store) throw new Error('Store is not ready. Run ingest first')

    const relevant = await store.similaritySearch(query, 5);
    const context = relevant.map((d: Document) => d.pageContent).join("\n---\n");

    const prompt = ChatPromptTemplate.fromTemplate(
        `You are a travel assistant for travelers in Poland.
Use ONLY the provided context to answer; if missing, say you don't know.
Be concise and practical. Answer in the user's language.

Context:
{context}

Question: {question}`
    );

    const chain = prompt.pipe(chat);
    const res = await chain.invoke({context, question: query});
    return res.content;
}