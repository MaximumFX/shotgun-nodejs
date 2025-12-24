/**
 * Batch entity CRUD requests
 *
 * @param  {Object} options.requests - List of requests to batch.
 * @return {Object[]} Mapped request results.
 */
const entityBatch = async function(this: any, { requests }: { requests: unknown[] }): Promise<unknown[]> {
	const body = {
		requests
	};

	const respBody = await this.request({
		method: 'POST',
		path: '/entity/_batch/',
		body,
	});
	return respBody.data;
};

export default entityBatch;
export {
	entityBatch,
};
