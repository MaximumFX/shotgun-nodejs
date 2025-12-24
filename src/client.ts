import fetch, {Response} from 'node-fetch';
import qs from 'qs';
import retry from 'async-retry';
import * as util from 'node:util';
import mixins from './client/index.js';

import {RequestError} from './error.js';
import {WithMixins} from './apply-mixins.js';

const DEFAULT_API_BASE_PATH = '/api/v1.1';
const RETRY_COUNT = 2;

enum GrantType {
	ClientCredentials = 'client_credentials',
	PasswordCredentials = 'password',
	SessionCredentials = 'session_token',
	RefreshCredentials = 'refresh',
}
type ClientCredentials = {
	client_id: string;
	client_secret: string;
	scope?: string;
	session_uuid?: string;
};
type PasswordCredentials = {
	username: string;
	password: string;
	auth_token?: string;
	scope?: string;
	session_uuid?: string;
};
type SessionCredentials = {
	session_token: string;
}
type RefreshCredentials = {
	refresh_token: string;
}

type Credentials = ClientCredentials | PasswordCredentials | SessionCredentials | RefreshCredentials;

type AuthToken = {
	refresh_token: string;
	access_token: string;
	token_type: string;
	[key: string]: unknown;
};

type RequestParams = {
	method?: string;
	path?: string;
	headers?: Record<string, string>;
	query?: Record<string, string | number | boolean>;
	body?: BodyInit;
	requestId?: string;
	skipBasePathPrepend?: boolean;
};

class ShotgunApiClientBase {
	siteUrl: string;
	credentials: Credentials;
	debug?: boolean;
	apiBasePath: string;

	private readonly _grant_type: GrantType;
	private _token: AuthToken | null;

	constructor({ siteUrl, credentials, debug, apiBasePath = DEFAULT_API_BASE_PATH }: { siteUrl: string; credentials: Credentials; debug?: boolean; apiBasePath?: string }) {
		this.siteUrl = siteUrl;

		this.credentials = credentials;
		this._grant_type = GrantType.ClientCredentials;
		if ('client_id' in credentials || 'client_secret' in credentials) {
			this._grant_type = GrantType.ClientCredentials;
		}
		else if ('username' in credentials || 'password' in credentials) {
			this._grant_type = GrantType.PasswordCredentials;
		}
		else if ('session_token' in credentials) {
			this._grant_type = GrantType.SessionCredentials;
		}
		else if ('refresh_token' in credentials) {
			this._grant_type = GrantType.RefreshCredentials;
		}

		this._token = null;
		this.debug = debug;

		if (apiBasePath && !apiBasePath.startsWith('/'))
			apiBasePath = '/' + apiBasePath;

		this.apiBasePath = apiBasePath;
	}

	get token(): AuthToken | null {
		return this._token;
	}

	set token(val: AuthToken | null) {
		this._token = val;
	}

	async connect(credentials: Credentials = this.credentials): Promise<AuthToken> {
		const { siteUrl, apiBasePath } = this;

		const url = new URL(`${siteUrl}${apiBasePath}/auth/access_token`);

		const resp = await this.fetchWithRetry(url, {
			method: 'POST',
			headers: {
				'Accept': 'application/json',
				'Content-Type': 'application/x-www-form-urlencoded',
			},
			body: qs.stringify({
				...credentials,
				'grant_type': this._grant_type
			}, {})
		});

		if (!resp.ok) {
			const respBody = await resp.text();
			const errorResp = new RequestError({ respBody });
			throw new Error(`Error getting connect response: ${errorResp}`);
		}

		let body: AuthToken;
		try {
			body = await resp.json();
		} catch (err: any) {
			throw new Error(`Error parsing connect response: ${err.message}`);
		}

		this.token = body;
		return body;
	}

	async refreshToken(): Promise<AuthToken> {
		const { siteUrl, apiBasePath, token } = this;

		if (!token)
			return await this.connect();

		const url = new URL(`${siteUrl}${apiBasePath}/auth/access_token`);
		url.search = qs.stringify({
			refresh_token: token.refresh_token,
			grant_type: GrantType.RefreshCredentials,
		});

		const resp = await this.fetchWithRetry(url, {
			method: 'POST',
			headers: {
				'Accept': 'application/json',
				'Content-Type': 'application/x-www-form-urlencoded',
			}
		});

		if (!resp.ok) {

			const respBody = await resp.text();
			const errorResp = new RequestError({ respBody });
			throw new Error(`Error getting refresh token response: ${errorResp}`);
		}

		let body: AuthToken;
		try {
			body = await resp.json();
		} catch (err: any) {
			throw new Error(`Error parsing refresh token response: ${err.message}`);
		}

		this.token = body;
		return body;
	}

	tokenExpired(token?: string): boolean {
		if (!token)
			return false;

		const jwtPayload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());

		return (Date.now() / 1000) > jwtPayload.exp;
	}

	async getAuthorizationHeader(): Promise<string> {
		let { token } = this;

		if (!token || this.tokenExpired(token.refresh_token))
			token = await this.connect();
		else if (this.tokenExpired(token.access_token))
			token = await this.refreshToken();

		return `${token.token_type} ${token.access_token}`;
	}

	async requestRaw({ method = 'GET', path, headers, query, body, requestId, skipBasePathPrepend }: RequestParams): Promise<Response> {
		const { siteUrl, apiBasePath, debug } = this;

		if (!path)
			path = '/';

		if (!path.startsWith('/'))
			path = '/' + path;

		if (apiBasePath && !skipBasePathPrepend)
			path = `${apiBasePath}${path}`;

		if (!headers)
			headers = {};

		const inHeaders = headers;
		headers = Object.assign({
			'Accept': 'application/json',
			'Content-Type': 'application/json',
			'Authorization': await this.getAuthorizationHeader(),
		}, inHeaders);

		const url = new URL(path, siteUrl);
		if (query)
			url.search = qs.stringify(query);

		if (body)
			body = JSON.stringify(body);

		if (debug)
			console.log('Sending request', requestId, url.href, util.inspect({ method, headers, body }, false, Infinity, true));

		return await this.fetchWithRetry(url, {method, headers, body});
	}

	async request(params: RequestParams): Promise<any> {
		const { debug } = this;
		const { method, path } = params;

		const requestId = Math.random().toString(36).substr(2);
		const resp = await this.requestRaw({ ...params, requestId });

		let respBody;
		try {
			respBody = await resp.json();
		} catch (err) {
			// Do nothing
		}

		if (debug)
			console.log('Response received', requestId, util.inspect(respBody, false, Infinity, true));

		if (!resp.ok)
			throw new RequestError({ method, path, respBody, resp });

		return respBody;
	}

	async fetchWithRetry(...args: Parameters<typeof fetch>): Promise<Response> {
		const { debug } = this;
		const fetchFn = this.getFetch();

		return retry(
			async (fnBail, attemptNumber) => {
				if (debug)
					console.log(`Request attempt #${attemptNumber}`);

				const resp = await fetchFn(...args);
				if (attemptNumber <= RETRY_COUNT && (resp.status >= 500 || resp.status === 0)) {
					throw new Error('Force-trigger retry');
				}
				return resp;
			},
			{
				retries: RETRY_COUNT,
			}
		);
	}

	getFetch(): (input: unknown, init?: unknown) => Promise<any> {
		if (typeof globalThis.fetch === 'function') {
			return globalThis.fetch.bind(globalThis) as (input: unknown, init?: unknown) => Promise<any>;
		}

		throw new Error('Fetch API is not available. Provide a global fetch implementation.');
	}
}

class ShotgunApiClient extends WithMixins(ShotgunApiClientBase, mixins) {}

export default ShotgunApiClient;
export {
	ShotgunApiClient,
};

