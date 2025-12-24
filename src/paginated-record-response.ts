type PaginatedLinks = {
	next?: string;
	prev?: string;
	[key: string]: string | undefined;
};

type PaginatedRecordParams<T> = {
	data: T[];
	links?: PaginatedLinks;
	_pageSize?: number;
};

type RequestClient = {
	request: (params: { path: string; skipBasePathPrepend?: boolean }) => Promise<PaginatedRecordParams<unknown>>;
};

class PaginatedRecordResponse<T = unknown> {
	data: T[];
	links: PaginatedLinks;
	pageSize?: number;

	constructor({ data, links, _pageSize }: PaginatedRecordParams<T>) {
		this.data = data;
		this.links = links || {};
		this.pageSize = _pageSize;
	}

	reachedEnd(): boolean {
		return this.data.length !== this.pageSize;
	}

	async getNext({ client }: { client: RequestClient }): Promise<PaginatedRecordResponse<T> | undefined> {
		const path = this.links.next;
		return this._get({ path, client });
	}

	async getPrev({ client }: { client: RequestClient }): Promise<PaginatedRecordResponse<T> | undefined> {
		const path = this.links.prev;
		return this._get({ path, client });
	}

	async _get({ path, client }: { path?: string; client: RequestClient }): Promise<PaginatedRecordResponse<T> | undefined> {
		if (!path)
			return;

		const out = new PaginatedRecordResponse(await client.request({
			path,
			skipBasePathPrepend: true
		}) as PaginatedRecordParams<T>);

		// Inherit page size
		out.pageSize = this.pageSize;

		if (!out.data.length)
			return;

		return out;
	}
}

export default PaginatedRecordResponse;
export {
	PaginatedRecordResponse,
};
