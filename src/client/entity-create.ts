/**
 * Create an entity.
 *
 * @param  {string} options.entity - Entity type.
 * @param  {Object} options.data   - Entity data.
 * @return {Object} Created entity.
 */
const entityCreate = async function(this: any, { entity, data }: { entity: string; data: Record<string, unknown> }): Promise<unknown> {
	const respBody = await this.request({
		method: 'POST',
		path: `/entity/${entity}`,
		body: data
	});
	return respBody.data;
};

export default entityCreate;
export {
	entityCreate,
};
