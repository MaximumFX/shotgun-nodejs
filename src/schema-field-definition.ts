type SchemaProperty = {
	property_name: string;
	value: unknown;
};

type SchemaFieldDefinitionBody = {
	data_type: string;
	properties: SchemaProperty[] | Record<string, unknown>;
};

class SchemaFieldDefinition {
	static DATA_TYPES = [
		'calculated',
		'checkbox',
		'currency',
		'date',
		'date_time',
		'duration',
		'entity',
		'float',
		'footage',
		'list',
		'multi_entity',
		'number',
		'percent',
		'status_list',
		'text',
		'timecode',
		'url',
		'uuid',
	];

	dataType?: string;
	properties: Record<string, unknown>;

	constructor(body?: SchemaFieldDefinitionBody) {
		this.properties = {};

		if (!body)
			return;

		const { data_type, properties } = body;

		this.setDataType(data_type);
		this.setProperties(properties);
	}

	setDataType(dataType: string): void {
		if (!SchemaFieldDefinition.DATA_TYPES.includes(dataType))
			throw new Error(`Invalid data type '${dataType}'`);
		this.dataType = dataType;
	}

	setProperties(properties: SchemaProperty[] | Record<string, unknown>): void {
		if (Array.isArray(properties)) {
			for (const p of properties) {
				this.properties[p.property_name] = p.value;
			}
			return;
		}

		if (properties && properties.constructor.name === 'Object') {
			this.properties = properties;
			return;
		}

		throw new Error('Invalid property input');
	}

	toBody(): { data_type: string | undefined; properties: SchemaProperty[], project_id?: number } {
		const data_type = this.dataType;
		const properties: SchemaProperty[] = [];
		for (const k in this.properties) {
			properties.push({
				property_name: k,
				value: this.properties[k],
			});
		}

		return {
			data_type,
			properties,
		};
	}
}

export default SchemaFieldDefinition;
export {
	SchemaFieldDefinition,
};
