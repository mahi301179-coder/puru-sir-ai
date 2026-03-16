import { pipeline } from '@xenova/transformers';

async function test() {
    const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    const texts = ['Hello world', 'How are you?'];
    const outputs = await embedder(texts, { pooling: 'mean', normalize: true });
    
    console.log('Outputs structure:', {
        type: typeof outputs,
        isArray: Array.isArray(outputs),
        keys: Object.keys(outputs),
        shape: outputs.dims
    });
    
    if (outputs.dims) {
        console.log('Tensor detected. Data length:', outputs.data.length);
    }
}

test();
