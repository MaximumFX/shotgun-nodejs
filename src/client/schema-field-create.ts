import { SchemaFieldDefinition } from '../schema-field-definition.js';

/**
 * Create an entity schema field.
 *
 * @param  {string}                options.entity                - Entity target.
 * @param  {SchemaFieldDefinition} options.schemaFieldDefinition - Field definition.
 * @return {Object} Schema (fields) definition.
 */
const schemaFieldCreate = async function(this: any, { entity, schemaFieldDefinition }: { entity: string; schemaFieldDefinition: SchemaFieldDefinition | ConstructorParameters<typeof SchemaFieldDefinition>[0] }): Promise<unknown> {
	if (!(schemaFieldDefinition instanceof SchemaFieldDefinition))
		schemaFieldDefinition = new SchemaFieldDefinition(schemaFieldDefinition);

	const body = schemaFieldDefinition.toBody();

	const respBody = await this.request({
		method: 'POST',
		path: `/schema/${entity}/fields`,
		body,
	});
	return respBody.data;
};

export default schemaFieldCreate;
export {
	schemaFieldCreate,
};
