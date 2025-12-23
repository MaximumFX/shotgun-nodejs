import { SchemaFieldDefinition } from '../schema-field-definition.js';

/**
 * Update an entity schema field.
 *
 * @param  {string}                options.entity                - Entity target.
 * @param  {string}                options.fieldName             - Target field name.
 * @param  {SchemaFieldDefinition} options.schemaFieldDefinition - Field definition.
 * @param  {number}                [options.project]             - Associated project.
 * @return {Object} Operation response data.
 */
const schemaFieldUpdate = async function(this: any, { entity, fieldName, schemaFieldDefinition, projectId }: { entity: string; fieldName: string; schemaFieldDefinition: SchemaFieldDefinition | ConstructorParameters<typeof SchemaFieldDefinition>[0]; projectId?: number }) {
	if (!(schemaFieldDefinition instanceof SchemaFieldDefinition))
		schemaFieldDefinition = new SchemaFieldDefinition(schemaFieldDefinition);

	const body = schemaFieldDefinition.toBody();

	if (projectId)
		body.project_id = projectId;

	const respBody = await this.request({
		method: 'PUT',
		path: `/schema/${entity}/fields/${fieldName}`,
		body,
	});
	return respBody.data;
};

export default schemaFieldUpdate;
export {
	schemaFieldUpdate,
};
