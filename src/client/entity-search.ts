import { PaginatedRecordResponse } from '../paginated-record-response.js';

/**
 * Query entities with complex filters.
 * Consult documentation for propoer syntax
 * https://developer.shotgunsoftware.com/rest-api/#searching
 *
 * @param  {string}       options.entity       - Entity type.
 * @param  {Object}       options.filters      - Filter input (array or hash format).
 * @param  {Array|String} [options.fields]     - List of fields to show.
 * @param  {Array|String} [options.sort]       - List of ordering fields.
 * @param  {number}       [options.pageSize]   - Upper limit of items shown on response page.
 * @param  {number}       [options.pageNumber] - Position in list of items to start querying from.
 * @return {PaginatedRecordResponse} Query results.
 */
const entitySearch = async function(this: any, { entity, filters, fields, sort, pageSize, pageNumber }: { entity: string; filters: Record<string, unknown> | unknown[]; fields?: string[] | string; sort?: string[] | string; pageSize?: number; pageNumber?: number }): Promise<PaginatedRecordResponse> {
	const query: Record<string, unknown> = {
		page: {
			size: pageSize || 500,
			number: pageNumber || 1,
		},
	};

	if (Array.isArray(fields))
		fields = fields.join(',');
	if (fields)
		query.fields = fields;

	if (Array.isArray(sort))
		sort = sort.join(',');
	if (sort)
		query.sort = sort;

	const contentType = Array.isArray(filters) ? 'array' : 'hash';

	const body = { filters };

	const respBody = await this.request({
		method: 'POST',
		path: `/entity/${entity}/_search`,
		headers: {
			'Content-Type': `application/vnd+shotgun.api3_${contentType}+json`
		},
		query,
		body,
	});
	respBody._pageSize = pageSize;
	return new PaginatedRecordResponse(respBody);
};

export default entitySearch;
export {
	entitySearch,
};
