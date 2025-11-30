export interface RenderItemsProps {
    categoryIndex: number;
    selectedCategory: string;
    categoryId: number;
    handleItemPress: (
        index: number,
        categoryName: string,
        categoryId: number,
        categorySlug: string
    ) => void;
    selectedService: string;
}