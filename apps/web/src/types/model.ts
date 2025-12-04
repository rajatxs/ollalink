/** The model interface. */
export interface IModel {
    id: string
    key: string
    name: string
    family: string
    size: number
    createdAt: Date
}

/** The model row interface. */
export interface IModelRow {
    id: string
    key: string
    name: string
    family: string
    size: number
    created_at: Date
}
