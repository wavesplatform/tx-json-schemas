const {dirname, resolve} = require('path');
const {writeFileSync} = require('fs');
const TJS = require('typescript-json-schema');
const schemaRef = process.env.TX_JSON_SCHEMAS_REF || 'master';

const TYPES = [
    'TTx',
    'TTxOrTxArray',
    'INodeRequestOptions',
    'IAliasTransaction',
    'IIssueTransaction',
    'ITransferTransaction',
    'IReissueTransaction',
    'IBurnTransaction',
    'IExchangeTransaction',
    'ILeaseTransaction',
    'ICancelLeaseTransaction',
    'IMassTransferTransaction',
    'ISetScriptTransaction',
    'ISetAssetScriptTransaction',
    'IDataTransaction',
    'ISponsorshipTransaction',
    'IInvokeScriptTransaction',
    'IUpdateAssetInfoTransaction',
    'ICommitToGenerationTransaction',
    'IOrder',
    'IOrderParams',
    'ICancelOrder',
    'ICancelOrderParams',
    'IAliasParams',
    'IIssueParams',
    'ITransferParams',
    'IReissueParams',
    'IBurnParams',
    'ILeaseParams',
    'ICancelLeaseParams',
    'IMassTransferParams',
    'ISetScriptParams',
    'ISetAssetScriptParams',
    'IDataParams',
    'ISponsorshipParams',
    'IInvokeScriptParams',
    'ICommitToGenerationParams',
    'IInvokeScriptPayment',
    'IUpdateAssetInfoParams',
    'IInvokeScriptCall',
    'TSeedTypes',
    'WithId',
    'WithTxType'
];

function buildSchemas() {
    // optionally pass argument to schema generator
    const settings = {
        required: true,
        include: [resolve('./transactions.ts')],
        excludePrivate: true,
        noExtraProps: false,
    };

    // optionally pass ts compiler options
    const compilerOptions = {
        strictNullChecks: true,
        skipLibCheck: true,
        resolveJsonModule: true,
        allowSyntheticDefaultImports: true,
        downlevelIteration: true,
        lib: ['dom', 'es2016', 'es2017']
    };

    const manifestPath = require.resolve('@waves/waves-transactions/package.json');
    const program = TJS.getProgramFromFiles(
        [
            resolve(dirname(manifestPath), require(manifestPath).types),
            resolve('./transactions.ts'),
        ],
        compilerOptions
    );

    const baseUrl = `https://raw.githubusercontent.com/wavesplatform/tx-json-schemas/${schemaRef}/src/schemas`;
    TYPES.forEach(type => {
        const id = `${baseUrl}/${type}.json`;
        const schema = TJS.generateSchema(program, type, {...settings, id});
        // Define generic LONG as number in JSON schema.
        schema.definitions = {...schema.definitions, LONG: {type: ['number']}};
        writeFileSync(`src/schemas/${type}.json`, JSON.stringify(schema, null, 2));
    });

    const manifest = `${TYPES.map(type => `import ${type} from './${type}.json';`).join('\n')}
export default {
  ${TYPES.join(',\n  ')}
};`;
    writeFileSync('src/schemas/index.ts', manifest);
}

buildSchemas();
