import entityBatch from './entity-batch.js';
import entityCreate from './entity-create.js';
import entityDelete from './entity-delete.js';
import entityItemUpload from './entity-item-upload.js';
import entityRead from './entity-read.js';
import entityReadAll from './entity-read-all.js';
import entityRevive from './entity-revive.js';
import entitySearch from './entity-search.js';
import entityUpdate from './entity-update.js';
import preferencesGet from './preferences-get.js';
import schemaFieldCreate from './schema-field-create.js';
import schemaFieldDelete from './schema-field-delete.js';
import schemaFieldRevive from './schema-field-revive.js';
import schemaFieldUpdate from './schema-field-update.js';
import schemaGet from './schema-get.js';

const mixins = {
	entityBatch,
	entityCreate,
	entityDelete,
	entityItemUpload,
	entityRead,
	entityReadAll,
	entityRevive,
	entitySearch,
	entityUpdate,
	preferencesGet,
	schemaFieldCreate,
	schemaFieldDelete,
	schemaFieldRevive,
	schemaFieldUpdate,
	schemaGet,
};

export default mixins;
export {
	entityBatch,
	entityCreate,
	entityDelete,
	entityItemUpload,
	entityRead,
	entityReadAll,
	entityRevive,
	entitySearch,
	entityUpdate,
	preferencesGet,
	schemaFieldCreate,
	schemaFieldDelete,
	schemaFieldRevive,
	schemaFieldUpdate,
	schemaGet,
};