import { Response } from 'node-fetch';

type ErrorObjectInput = {
	id?: string;
	status?: string | number;
	code?: string | number;
	title?: string;
	detail?: string;
	source?: unknown;
	meta?: unknown;
};

class ErrorResponse {
	errors: ErrorObject[];

	constructor({ errors }: { errors?: ErrorObjectInput[] } = {}) {
		this.errors = (errors ?? []).map(err => new ErrorObject(err));
	}

	toString(): string {
		return this.errors.map(err => `${err.title} (Code ${err.code})`).join('; ');
	}
}

class ErrorObject {
	id?: string;
	status?: string | number;
	code?: string | number;
	title?: string;
	detail?: string;
	source?: unknown;
	meta?: unknown;

	constructor({ id, status, code, title, detail, source, meta }: ErrorObjectInput = {}) {
		this.id = id;
		this.status = status;
		this.code = code;
		this.title = title;
		this.detail = detail;
		this.source = source;
		this.meta = meta;
	}
}

type RequestErrorInput = {
	message?: string;
	method?: string;
	path?: string;
	respBody?: unknown;
	resp?: Response;
};

class RequestError extends Error {
	simpleMessage: string;
	body: unknown;
	resp?: Response;

	constructor({ message, method, path, respBody, resp }: RequestErrorInput) {
		let simpleMessage = 'Error performing request';
		if (method) simpleMessage += ' ' + method;
		if (path) simpleMessage += ' ' + path;

		if (!message) {
			message = simpleMessage;
			if (respBody) message += ': ' + JSON.stringify(respBody);
		}
		super(message);

		this.simpleMessage = simpleMessage;
		this.body = respBody;
		this.resp = resp;
	}
}

export {
	ErrorResponse,
	RequestError,
};