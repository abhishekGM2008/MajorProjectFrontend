import { Link, NavLink } from "react-router-dom";
import useFetch from "../../useFetch";
import { useState } from "react";

const Header = () => {
    const [searchData , setSearchData] = useState(' ');
    const [showSearchPanel , setShowSearchPanel] = useState(false)
    const [searchSneakers, setSearchSneakers] = useState([])

    const {data: allSneakersData} = useFetch(`https://sneakers-backend-9rzz.vercel.app/sneakers/all`)
    const {data} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/wishlist/get`)
    const {data: cartSneakers} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/cart/get`)
    const cartSneakersLength = cartSneakers? cartSneakers.data && cartSneakers.data.length : 0;

    const allSneakers = allSneakersData? allSneakersData.data : [];

    const handleSearchField = (event) => {
        setSearchData(event.target.value)
        const sneakersFound = allSneakers? allSneakers.filter(sneakers => event.target.value !== "" && sneakers.title.toLowerCase().includes(event.target.value.toLowerCase())) : [];
        if(sneakersFound.length > 0 && searchData !== ''){
            setSearchSneakers(sneakersFound)
            setShowSearchPanel(searchSneakers.length > 0)
        }else{
            setShowSearchPanel(sneakersFound.length > 0)
            setSearchSneakers([])
        }
    }
    return(
        <>
        <header>
        <nav className="navbar navbar-expand-lg navbar-light bg-white">
        <div className="container">
        {/*Name of the Company.*/}
        <NavLink className="navbar-brand fw-bold">OUT</NavLink>
        {/*Search Space*/}
        <div className="d-flex ms-auto w-30 position-relative">
           <input 
            id="searchSneakers"
            className="form-control"
            type="search"
            placeholder="Search Sneakers"
            value={searchData}
            onChange={handleSearchField}
            onFocus={() => setShowSearchPanel(searchSneakers.length > 0)}
            />
        </div>
        {/*Search panel*/}
        {showSearchPanel && (
            <div className="container position-absolute w-100 bg-white border shadow p-3 mt-1"
               style={{ top: "100%", width: "1000px", minHeight: "200px", maxHeight: "1200px", overflowY: "auto", zIndex: 1000 }}>
                <div className="container">
                    <div className="row">
                    {searchSneakers.map((sneakers, index) => (
                        <div className="col-md-4" key={index}>
                        <div className="card mb-4">
                         <div className="position-relative">
                            <Link to={`/sneakersDetails/${sneakers._id}`}>
                                <img src={sneakers.productImage} className="card-img-top bg-light object-fit-fill border img-fluid" style={{width: "350px", height: "300px"}} alt="Sneakers Poster"/>
                            </Link>
                         </div>
                         <div className="card-body">
                         <p>{sneakers.title}</p>
                         <p>{sneakers.price}</p>
                         <Link className="btn btn-danger" to={`/checkOut/${'purchase'}/${sneakers._id}`}>Purchase Now</Link>
                         </div>
                        </div>
                        </div>
                    ))}
                    </div>
                </div>
             </div>
        )}
        <ul className="navbar-nav ms-auto">
                    <li className="nav-item">
                        <NavLink className="nav-link position-relative" to={'/store/wishlist'}>
                        <FaHeart color="grey" size={24}/>
                        <span className="position-absolute top-30 start-100 translate-middle badge rounded-pill bg-danger">
                        {data? data.data && data.data.length>0 && data.data.length : 0}
                        </span>
                        </NavLink>
                    </li>
                    <li className="nav-item ms-4">
                        <NavLink className="nav-link position-relative" to={`/cart`}>
                        <FaShoppingCart color="grey" size={24} />
                        <span className="position-absolute top-30 start-100 translate-middle badge rounded-pill bg-danger">
                        {cartSneakersLength}
                        </span>
                        </NavLink>
                    </li>
                    <li className="nav-item ms-4">
                        <NavLink className="nav-link position-relative" to={`/userProfile`}>
                        <FaUserCircle color="grey" size={24} />
                        </NavLink>
                    </li>
                    </ul>
        </div>
        </nav>
        </header>
         </>
    )
}
export default Header;