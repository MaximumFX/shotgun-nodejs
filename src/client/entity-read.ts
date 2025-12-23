/**
 * Read a specific entity.
 *
 * @param  {string}       options.entity    - Entity type.
 * @param  {number}       options.entityId  - Target entity ID.
 * @param  {Array|String} [options.fields]  - List of fields to show.
 * @param  {Object}       [options.options] - Request option settings.
 * @return {Object} Entity information.
 */
const entityRead = async function(this: any, { entity, entityId, fields, options }: { entity: string; entityId: number; fields?: string[] | string; options?: Record<string, unknown> }): Promise<unknown> {
	const query: Record<string, unknown> = {};

	if (Array.isArray(fields))
		fields = fields.join(',');
	if (fields)
		query.fields = fields;

	if (options) {
		query.options = options;
	}

	const respBody = await this.request({
		method: 'GET',
		path: `/entity/${entity}/${entityId}`,
		query,
	});
	return respBody.data;
};

export default entityRead;
export {
	entityRead,
};
