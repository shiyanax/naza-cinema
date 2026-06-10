import { Search as SearchIcon } from 'lucide-react'

const Search = ({ searchTerm, setSearchTerm }) => {
  return (
    <div className="search">
      <div>
        <SearchIcon className="search-icon" size={20} strokeWidth={2} />

        {/* 
          This is a controlled input.

          value={searchTerm} means the input value comes from React state.
          onChange updates searchTerm every time the user types.
        */}
        <input
          type="text"
          placeholder="Search through thousand of movies"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>
    </div>
  );
};

export default Search;
