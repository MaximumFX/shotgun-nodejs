/**
 * Delete an entity schema field.
 *
 * @param  {string} options.entity    - Entity target.
 * @param  {string} options.fieldName - Target field name.
 * @return {Object} Operation response data.
 */
const schemaFieldDelete = async function(this: any, { entity, fieldName }: { entity: string; fieldName: string }): Promise<unknown> {
	let respBody = await this.request({
		method: 'DELETE',
		path: `/schema/${entity}/fields/${fieldName}`,
	});
	return respBody;
};

export default schemaFieldDelete;
export {
	schemaFieldDelete,
};
