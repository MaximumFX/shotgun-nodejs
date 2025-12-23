/**
 * Delete an entity.
 *
 * @param  {string} options.entity   - Entity type.
 * @param  {number} options.entityId - Target entity ID.
 * @return {Object} Request result.
 */
const entityDelete = async function(this: any, { entity, entityId }: { entity: string; entityId: number }): Promise<unknown> {
	return await this.request({
		method: 'DELETE',
		path: `/entity/${entity}/${entityId}`,
	});
};

export default entityDelete;
export {
	entityDelete,
};
