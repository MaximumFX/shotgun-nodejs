import fetch from 'node-fetch';
import { fromBuffer } from 'file-type';

/**
 * Upload an entity item
 *
 * @param  {string}   options.entity                 - Entity type.
 * @param  {number}   options.entityId               - Target entity ID.
 * @param  {string}   [options.fieldName]            - Target entity field name (optional).
 * @param  {Object}   options.targetFileName         - Name of file to refer as once uploaded.
 * @param  {Object}   options.uploadFileBlob         - File data.
 * @param  {string[]} [options.additionalUploadData] - File metadata.
 * @return {Object} Request information.
 */
type UploadFileBlob = Buffer & { type?: string; size?: number };

const entityItemUpload = async function(this: any, { entity, entityId, fieldName, targetFileName, uploadFileBlob, additionalUploadData = {} }: { entity: string; entityId: number; fieldName?: string; targetFileName: string; uploadFileBlob: UploadFileBlob; additionalUploadData?: Record<string, unknown> }) {

	let path = `/entity/${entity}/${entityId}`;
	if (fieldName) path += `/${fieldName}`;
	path += '/_upload';

	// Get upload link
	let uploadMetadata = await this.request({
		method: 'GET',
		path,
		query: { filename: targetFileName },
	});

	// Sanity: NodeJS Buffer to Blob
	if (uploadFileBlob instanceof Buffer) {
		const fileInfo = await fromBuffer(uploadFileBlob);
		uploadFileBlob.type = fileInfo?.mime ?? uploadFileBlob.type;
		uploadFileBlob.size = uploadFileBlob.length;
	}

	// If upload link is not AWS, then API makes guess on the host.
	// Wrong in test and private environments. Apply correction if needed.
	let uploadUrl = new URL(uploadMetadata.links.upload);
	let siteUrl = new URL(this.siteUrl);
	if (uploadUrl.hostname === siteUrl.hostname) {
		uploadUrl.protocol = siteUrl.protocol;
		uploadUrl.port = siteUrl.port;
	}

	if (this.debug) {
		console.log('PUT file', uploadUrl.href, uploadFileBlob.type, uploadFileBlob.size);
	}

	if (typeof globalThis.fetch !== 'function') {
		throw new Error('Fetch API is not available. Provide a global fetch implementation.');
	}

	const fetchFn = globalThis.fetch.bind(globalThis);

	// Upload file
	let uploadResp = await fetchFn(uploadUrl, {
		method: 'PUT',
		headers: {
			'Content-Type': uploadFileBlob.type || 'application/octet-stream',
			'Content-Size': uploadFileBlob.size?.toString() ?? ""
		},
		body: uploadFileBlob as unknown as Blob, // Ignore type and size
	});

	if (!uploadResp.ok) {
		let reason = await uploadResp.text();
		throw new Error(`Error uploading file: ${reason}`);
	}

	// Complete loop by persisting metadata
	await this.request({
		method: 'POST',
		path: uploadMetadata.links.complete_upload,
		// links.complete_upload already includes base path
		skipBasePathPrepend: true,
		body: {
			'upload_info': uploadMetadata.data,
			'upload_data': additionalUploadData
		},
	});
};

export default entityItemUpload;
export {
	entityItemUpload,
};
