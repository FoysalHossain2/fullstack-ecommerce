import { useState, type FormEvent } from 'react';
import { ChevronDownIcon } from '../icons';

export interface SearchPayload {
  query: string;
  category: string;
}

export interface SearchBarProps {
  categories: string[];
  onSubmit?: (payload: SearchPayload) => void;
}

export default function SearchBar({ categories, onSubmit }: SearchBarProps) {
  const [category, setCategory] = useState(categories[0]);
  const [query, setQuery] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Placeholder for the product search endpoint (GET /api/v1/products?search=...).
    onSubmit?.({ query: query.trim(), category });
  };

  return (
    <form className="search" role="search" onSubmit={handleSubmit}>
      <div className="search__select-wrap">
        <label className="visually-hidden" htmlFor="search-category">
          Filter by category
        </label>
        <select
          id="search-category"
          className="search__select"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="search__chevron" size={15} />
      </div>

      <label className="visually-hidden" htmlFor="search-input">
        Search products
      </label>
      <input
        id="search-input"
        className="search__input"
        type="search"
        placeholder="Search here..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <button className="search__button" type="submit">
        Search here
      </button>
    </form>
  );
}
