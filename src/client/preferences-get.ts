/**
 * Fetch preferences.
 *
 * @param  {string} options.names - List of preference names.
 * @return {Object} Hash table of preferences.
 */
const preferencesGet = async function(this: any, { names }: { names: string[] | string }): Promise<Record<string, unknown>> {
	if (!Array.isArray(names)) names = [names];
	names = names.filter(Boolean).join(',');

	const query = {
		prefs: names
	};

	const respBody = await this.request({
		method: 'GET',
		path: '/preferences',
		query,
	});
	return respBody.data;
};

export default preferencesGet;
export {
	preferencesGet,
};
