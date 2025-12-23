/**
 * Revive an entity.
 *
 * @param  {string} options.entity - Entity type.
 * @param  {number} options.entityId  - Target entity ID.
 * @return {Object} Revived entity.
 */
const entityRevive = async function(this: any, { entity, entityId }: { entity: string; entityId: number }): Promise<unknown> {
	const respBody = await this.request({
		method: 'POST',
		path: `/entity/${entity}/${entityId}`,
		query: {
			revive: true,
		},
	});
	return respBody.data;
};

export default entityRevive;
export {
	entityRevive,
};
