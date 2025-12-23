type Ctor<T = object> = new (...args: any[]) => T;

export function WithMixins<
    TBase extends Ctor,
    TMixins extends Record<string, Function>
>(Base: TBase, mixins: TMixins) {
    class Mixed extends Base {}
    Object.assign(Mixed.prototype, mixins);
    return Mixed as unknown as (new (
        ...args: ConstructorParameters<TBase>
    ) => InstanceType<TBase> & {
        [K in keyof TMixins]: TMixins[K];
    });
}