import { createStore } from 'solid-js/store';

const [filterStore, setFilterStore] = createStore({
  categories: [],
  sort: 'popularity',
  columns: 4,
});

export const filterActions = {
  setCategories(categories) {
    setFilterStore('categories', categories);
  },
  toggleCategory(name) {
    setFilterStore('categories', (current) => current.includes(name)
      ? current.filter((item) => item !== name)
      : [...current, name]);
  },
  setSort(sort) {
    setFilterStore('sort', sort);
  },
  toggleColumns() {
    setFilterStore('columns', (columns) => columns === 4 ? 5 : 4);
  },
};

export { filterStore };
