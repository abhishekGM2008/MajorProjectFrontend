import { Link, useNavigate, useParams } from "react-router-dom";
import useFetch from "../useFetch";
import Header from "../components/Header"
import { useEffect, useState } from "react";
import {MdFavorite} from "react-icons/md"
import { useSneakersContext } from "../contexts/SneakersContext";

//function to display the Sneakers
const DisplaySneakers = ({sneakerData}) => {
    const navigate = useNavigate()
    const [cartDataRefetch, setCartDataRefetch] = useState(false)
    const [wishlistAlert , setWishlistAlert] = useState({status: null, bgColor: ''})
    const [addWishlistSneakers, setAddWishlistSneakers] = useState({sneakersInWishlist: ""})
    const [wishlistUpdate, setWishlistUpdate] = useState(false)
    const [liked, setLiked] = useState(false)

    const [addAndCheckSneakersInCart, setAddAndCheckSneakersInCart] = useState('')

    const {data: wishlistData} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/wishlist/get?updated=${wishlistUpdate}`)
    const wishlistDataFound = wishlistData? wishlistData.data || wishlistData.error :[]

    const {data, loading, error} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/cart/get?updated=${cartDataRefetch}`)
    const cartSneakers = data? data.data || data.error : []

    //functon to check if this Sneakers is already in wishlist or not.
    const checkSneakersInWishlist = (sneakersId) => {
        const statusOsSneakersInWishlist = wishlistDataFound !== "No wishlist Sneakers found." ? wishlistDataFound.reduce((acc, curr) => {
            if(sneakersId === curr.sneakersInWishlist._id){
                acc = true
            }
            return acc
        }, false) : false
        return statusOsSneakersInWishlist
    }

    useEffect(() => {
        if(addWishlistSneakers.sneakersInWishlist.length === 24){ // .length === 24 , cause id in db always contain 24 digits. so 24 digits exist then it knowa that the data is present
            if(!checkSneakersInWishlist(addWishlistSneakers.sneakersInWishlist)){
                addSneakersToWishlist()
            } else {
                removeSneakersFromWishlist()
            }
        }
    }, [addWishlistSneakers])

    //function to add Sneakers to wishlist when clicked
    const addSneakersToWishlist = async () => {
        try{
            const response = await fetch('https://sneakers-backend-pearl.vercel.app/sneakers/wishlist/add', {
                method: "POST",
                body: JSON.stringify(addWishlistSneakers),
                headers: {
                    'content-type': 'application/json'
                },
            })

            if(!response.ok){
                throw "Failed to add Sneakers to wishlist."
            }
            const sneakersData = await response.json()
            if(sneakersData){
                console.log("Success", sneakersData)
                setWishlistUpdate((prev) => !prev)
                setLiked(false)
                showWishlistMessage('Sneakers added to wishlist', 'green')
                window.location.reload()
            }
        }
        catch(error){
            console.log(error)
        }
    }

    //function to delete Sneakers from wishlist.
    const removeSneakersFromWishlist = async () => {
        const deleteSneakersId = wishlistDataFound !== "no wishlist Sneakers found" && wishlistDataFound.reduce((acc, curr) => {
            if(addWishlistSneakers.sneakersInWishlist === curr.sneakersInWishlist._id){
                acc = curr._id
            }
            return acc
        }, "")
        try{
            const response = await fetch(`https://sneakers-backend-pearl.vercel.app/sneakers/wishlist/delete/${deleteSneakersId}`, {
                method: "DELETE"
            })
            if(!response.ok){
                throw "failed to delete Sneakers."
            }
            const data = await response.json()
            if(data){
                console.log(data.message)
                setWishlistUpdate((prev) => !prev)
                setLiked(false)
                showWishlistMessage('Sneakers removed from wishlist', 'red')
                window.location.reload()
            }
        }
        catch(error){
            console.log(error)
        }
    }

    //function to update color of product in wishlist
    const updateWishlistColor = (sneakersId) => {
        const status = wishlistDataFound !== "no wishlist sneakers found." ? wishlistDataFound.reduce((acc, curr) => {
            if(sneakersId === curr.sneakersInWishlist._id){
                acc = true
            }
            return acc
        }, false) : false
        return status
    }

    //function to check sneakers present in cart or not
    const checkSneakersPresentInCart = cartSneakers !== "no cart sneakers found" ? cartSneakers.reduce((acc, curr) => {
        if(addAndCheckSneakersInCart === curr.sneakersIncart._id){
            acc.status = true
            acc.sneakersIdToUpdate = curr._id
        }
        return acc
    }, {status: false, sneakersIdToUpdate: ''}) : {status: false}

    useEffect(() => {
        if(addAndCheckSneakersInCart.length === 24 && checkSneakersPresentInCart){
            if(checkSneakersPresentInCart.status){
                console.log('quantity', checkSneakersPresentInCart)
                navigate("/cart", {state: {message: "updateQuantityofSneakers"}})
                updateSneakersQuantity(addAndCheckSneakersInCart, checkSneakersPresentInCart.sneakersIdToUpdate, "increase")
            }
            else {
                console.log('new Cart', checkSneakersPresentInCart)
                navigate("/cart", {state: {message: "add"}})
                addSneakersToCart(addAndCheckSneakersInCart)
            }
        }
    }, [addAndCheckSneakersInCart])

    //function to add Sneakers to cart
    const addSneakersToCart = async (sneakid) => {
        const newSneakersDetails = {sneakersIncart: sneakid, quantity: 1}
        try{
            const response = await fetch("https://sneakers-backend-pearl.vercel.app/sneakers/cart/add", {
                method: "POST",
                body: JSON.stringify(newSneakersDetails),
                headers: {
                    'content-type': 'application/json'
                }
            })
            if(!response.ok){
                throw 'failed to add sneakers to cart.'
            }

            const data = await response.json()
            if(data.data){
                console.log(data.message)
            }
        }
        catch(error){
            console.log(error)
        }
    }

    //function to update sneakers quantity in cart
    const updateSneakersQuantity = async (sneakid, sneakersIdToUpdate, updateType) => {
        const updateQuantityofSneakers = cartSneakers.reduce((acc, curr) => {
            if(sneakid === curr.sneakersIncart._id && updateType === 'increase'){
                acc.quantity = curr.quantity + 1
            }
            else if(sneakid === curr.sneakersIncart._id && updateType === 'decrease'){
                acc.quantity = curr.quantity - 1
            }
            return acc
        }, {quantity: 0})
        try{
            const response = await fetch(`https://sneakers-backend-pearl.vercel.app/sneakers/cart/update/${sneakersIdToUpdate}`, {
                method: "POST",
                body:JSON.stringify(updateQuantityofSneakers),
                headers: {
                    'content-type': 'application/json'
                }
            })
            if(!response.ok){
                throw 'failed to update sneakers quantity to cart.'
            }
            const data = await response.json()
            if(data.data){
                console.log(data.message)
            }
        }
        catch(error){
            console.log(error)
        }
    }
    const showWishlistMessage = (message, colorName) => {
        setWishlistAlert({status: message, bgColor: colorName})
        setTimeout(() => {
            setWishlistAlert({status: null, bgColor: ''})
        }, 3000)
    }

    return(
        <div>
            <div className="row my-2 mx-2">
            <p className="my-3"><strong>Showing All Sneakers</strong>(Showing {sneakerData.length || 0} sneakers)</p>
            {sneakerData.map((sneakers, index) => {
                <div className="col-md-4" key={index}>
                <div className="card mb-3">
                <div className="position-relative">
                <Link to={`/sneakersDetails/${sneakers._id}`}>
                <img src="{sneakers.productImage" className="card-img-top bg-light object-fit-fill border ing-fluid" style={{width:"350px", height:"300px"}} alt="Sneakers Image"/>
                </Link>
                <span className="badge position-absolute top-0 end-0 mt-2 me-2 rounded-circle">
                                <MdFavorite
                                size={25}
                                onClick={() => setAddWishlistSneakers({sneakersInWishlist: sneakers._id})} 
                                style={{
                                    color: updateWishlistColor(sneakers._id)? "#E91E63": "grey",
                                    cursor: "pointer",
                                    transition: "color 0.0999s ease-in-out, transform 0.0999s ease",
                                    transform: liked ? "scale(1)" : "scale(1)"
                                }}
                                />
                </span>
                </div>
                <div className="card-body">
                 <p>{sneakers.title}</p>
                 <p>{sneakers.price}</p>
                  <button className="btn btn-primary me-3" onClick={() => setAddAndCheckSneakersInCart(sneakers._id)}>Add To Cart</button>
                            <Link className="btn btn-danger" to={`/checkOut/${'buynow'}/${sneakers._id}`}>Buy Now</Link>
                </div>
                </div>
                </div>
            })}
            </div>
                {wishlistAlert.status && (
                <div className="position-fixed bottom-0 start-50 translate-middle-x">
                <div className="py-3 px-3 text-white fs-5" style={{backgroundColor: wishlistAlert.bgColor}} role="alert">
                    {wishlistAlert.status}
                </div>
                </div>
                )}
        </div>
    )
}

const SneakersListing = () =>{
    const [filteredData, setFilteredData] = useState([])
    const [selectedFilters, setSelectedFilters] = useState({
        categories: [],
        rating: '',
        sortBy: '',
        priceRange: 10000
    })
    const [showFilterData, setFilterData] = useState(false)
    const [showAllData, setAllData] = useState(true)
    const {sneakersCategory} = useParams()
    const {data, loading, error} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/category/${sneakersCategory}`)
    const sneakersData = data ? data.data || data.error : []

    //function to update the filters and apply them
     const applyFilters = () => {
        let updatedData = data?.data || []

        //Apply category filter.
        if(selectedFilters.categories.length > 0){
            updatedData = updatedData.filter(sneakers => {
                selectedFilters.categories.some(category => sneakers.details.includes(category))
            })
        }

        //Apply Rating filter
            if(selectedFilters.rating){
                updatedData = updatedData.filter(sneakers => sneakers.rating >= Number(selectedFilters.rating))
            }

        //Apply Price Range Filter
        if(selectedFilters.priceRange){
            updatedData = updatedData.filter(sneakers => Number(sneakers.price) >= Number(selectedFilters.priceRange))
        }

        //Apply Sorting
        if(selectedFilters.sortBy === "low"){
            updatedData = [...updatedData].sort((a, b) => Number(a.price) - Number(b.price))
        } else if(selectedFilters.sortBy === "high"){
            updatedData = [...updatedData].sort((a, b) => Number(b.price) - Number(a.price))
        }

        setFilterData(updatedData)
     }


     //RE-run filters when 'selectedFilters' change

     useEffect(() => {
        applyFilters()
     }, [selectedFilters])

     useEffect(() => {
        if(filteredData.length > 0){
            setAllData(false)
            setFilterData(true)
        }
     }, [filteredData])


     //category Filter
     const handleCategoryFilter = (event) => {
        const {checked, value} = event.target 
        setSelectedFilters(PrevFilters => ({
            ...PrevFilters,
            rating: event.target.value
        }))
     }

     //sorting Filter
     const handleSortByFilter = (event) => {
        setSelectedFilters(PrevFilters => ({
            ...PrevFilters,
            sortBy: event.target.value
        }))
     }

     //price Range Filter
     const handlePriceRangeFilter = (event) => {
        setSelectedFilters(PrevFilters => ({
            ...PrevFilters,
            priceRange: event.target.value
        }))
     }

     const handleClearAllFilter = () => {
        setSelectedFilters({
            categories: [],
            rating: '',
            sortBy: '',
            priceRange: 10000
        })
     }

     return(
        <div>
           <Header/>
           <div>
               <div className="row ms-2">
                 <div className="col-md-3">
                  <div className="position-relative">
                   <p className="position-absolute top-0 start-0 mt-2 fw-bolder fs-4">Filters</p>
                    <button className="position-absolute top-0 end-0 mt-2 me-2 btn btn-primary" onClick={handleClearAllFilter}>Clear Filters</button>
                  </div>
                     <div className="mt-5">
                            <label htmlFor="price-range" className="fw-bolder fs-5 form-label">Price Range:</label><br/>
                            <input type="range" className="form-range" min="10000" max="100000" step="10000" id="price-range" value={selectedFilters.priceRange} onChange={handlePriceRangeFilter}/> 
                            <div class="d-flex justify-content-between">
                                <span id="min-price">₹10000</span>
                                <span id="min-price">₹10000</span>
                            </div>
                 </div> <hr/>

                 <div>
                           <label htmlFor="categoryOfSneakers" className="fw-bolder fs-5">Category</label><br/>
                            <label htmlFor="Unisex"><input type="checkbox" id="Unisex" name="categoryOfSneakers" value={'Unisex'} onChange={handleCategoryFilter} checked={selectedFilters.categories.includes('Unisex')}/>Unisex</label><br/>
                            <label htmlFor="Men"><input type="checkbox" id="Men" name="categoryOfSneakers" value={'Men'} onChange={handleCategoryFilter} checked={selectedFilters.categories.includes('Men')}/>Men</label>
                </div><hr/>

                <div>
                            <label htmlFor="ratingsOfSneakers" className="fw-bolder fs-5">Ratings</label><br/>
                            <label htmlFor="fourStarRating"><input type="radio" id="fourStarRating" name="ratingsOfSneakers" value={'4'} onChange={handleRatingFilter} checked={selectedFilters.rating.includes('4')}/>4 Star & above</label><br/>
                            <label htmlFor="threeStarRating"><input type="radio" id="threeStarRating" name="ratingsOfSneakers" value={'3'} onChange={handleRatingFilter} checked={selectedFilters.rating.includes('3')}/>3 Star & above</label><br/>
                            <label htmlFor="twoStarRating"><input type="radio" id="twoStarRating" name="ratingsOfSneakers" value={'2'} onChange={handleRatingFilter} checked={selectedFilters.rating.includes('2')}/>2 Star & above</label><br/>
                            <label htmlFor="oneStarRating"><input type="radio" id="oneStarRating" name="ratingsOfSneakers" value={'1'} onChange={handleRatingFilter} checked={selectedFilters.rating.includes('1')}/>1 Star & above</label>
                 </div><hr/>

                 <div>
                            <label htmlFor="sortByPrice" className="fw-bolder fs-5">Sort By</label><br/>
                            <label htmlFor="lowToHigh"><input type="radio" id="lowToHigh" name="sortByPrice" value={'low'} onChange={handleSortByFilter} checked={selectedFilters.sortBy.includes('low')}/>Price-Low to High</label><br/>
                            <label htmlFor="highToLow"><input type="radio" id="highToLow" name="sortByPrice" value={'high'} onChange={handleSortByFilter} checked={selectedFilters.sortBy.includes('high')}/>Price-High to Low</label>
                        </div>
                    </div>
                    <div className="col-md-9 bg-secondary-subtle">
                    
                    {loading ? (
                        <div className="d-flex justify-content-center">
                        <div className="spinner-border" role="status">
                        <span className="visually-hidden">Loading...</span>
                        </div>
                        </div>
                    ) : error ? (
                        <p className="fs-3 fw-bolder">{error}</p>
                    ) : sneakersData === "no Sneakers Found." ? (
                        <p className="fs-3 fw-bolder">No Sneakers Available.</p>
                    ) : showFilterData && filteredData.length > 0 ? (
                        <DisplaySneakers sneakerData={filteredData} />
                    ) : showFilterData ? (
                        <p className="fs-3 fw-bolder">No Sneakers match the selected filters.</p>
                    ) : (
                        <DisplaySneakers sneakerData={sneakersData} />
                    )
                } 

                    </div>
               </div>
           </div>
        </div>
     )
}
export default SneakersListing;