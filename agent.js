import {GoogleGenAI} from "@google/genai"
import axios from "axios";
import readlineSync from "readline-sync";

const ai = new GoogleGenAI({});

const externalTools = {
    cryptoTool: cryptoTool
}

const toolConfig = [{
    name: "cryptoTool",
    description: 'Get the current price of a cryptocurrency in INR. Input wlll be given by coin names like bitcoin ethereum etc.',
    parameters: {
        type: "object",
        properties: {
            coinName: {
                type: "string",
                description: "Name of the cryptocurrency coin"
            }
        },
        required: ["coinName"]
    }
}]

const History = [];

while(true){
    const question = readlineSync.question('Ask me question (or type "exit" to quit): ');
    if(question.toLowerCase() == "exit"){
        break;
    }
    History.push({role: "user",parts});
    const AIResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents: History,
        config: {
            tools: [{
                functionDeclarations: toolConfig
            }]
        }
    })

    if(AIResponse.functionCalls && AIResponse.functionCalls.length > 0){
        const functionCall = AIResponse.functionCalls[0];
        console.log(functionCall);
        const {name, args} = functionCall;
        // const response =  await name(args.coinName);
        const res = await externalTools[name](args.coinName)
        console.log(res);        // const response = await functionCall.name(functionCall.args.coinName);
        // console.log(response);


    }else{
        console.log(AIResponse.text);
    }
}

async function cryptoTool(coinName){
  const response = await axios.get(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&ids=${coinName}`)
//   console.log(response.data);
  return response.data[0].current_price;
}



cryptoTool("bitcoin");