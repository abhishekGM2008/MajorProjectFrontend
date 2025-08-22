import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import useFetch from "../useFetch";
import { useEffect, useState } from "react";
import { MdFavorite } from "react-icons/md";

const WishlistSneakersDetails = () => {
const navigate = useNavigate()
const [alertMessage , setAlertMessage] = useState({status: null, bgColor: ''})
const [addWishlistSneakers, setAddWishlistSneakers] = useState({sneakersInWishlist: ""})
const [wishlistUpdate, setWishlistUpdate] = useState(true)
const [liked, setLiked] = useState(true)
    
const [addAndCheckSneakersInCart, setAddAndCheckSneakersInCart] = useState('')

const {data: wishlistData} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/wishlist/get?updated=${wishlistUpdate}`)
const wishlistDataFound = wishlistData? wishlistData.data || wishlistData.error :[]

const {data, loading, error} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/cart/get`)
const cartSneakers = data? data.data || data.error : []

    useEffect(() => {
        if(addWishlistSneakers.sneakersInWishlist.length === 24){
            removeSneakersFromWishlist();
        }
    }, [addWishlistSneakers]);

    //function to delete Sneakers from wishlist.
    const removeSneakersFromWishlist = async () => {
        const deleteSneakersId = wishlistDataFound.length > 0 && wishlistDataFound.reduce((acc, curr) => {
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

      //function to update color of product in wishlist
    const updateWishlistColor = (sneakersId) => {
        const status = wishlistDataFound.length > 0 ? wishlistDataFound.reduce((acc, curr) => {
            if(sneakersId === curr.sneakersInWishlist._id){
                acc = true
            }
            return acc
        }, false) : false
        return status
    }


        const showAlertMessage = (message, colorName) => {
        setAlertMessage({status: message, bgColor: colorName});
        setTimeout(() => {
            setAlertMessage({status: null, bgColor: ''});
        }, 2000); 
    };

     return(
        <div>
            <Header wishlistUpdate = {wishlistUpdate}/>
            <div className="container">
                {loading && 
                    <div class="d-flex justify-content-center">
                        <div class="spinner-border" role="status">
                        <span class="visually-hidden">Loading...</span>
                        </div>
                    </div>
                }
                {error ? (<p>{error}</p>):
                    wishlistDataFound === "no wishlist products found."? (
                        <p className="fs-3 fw-bolder">{wishlistDataFound}</p>
                    ): (
                        <div className="row my-2 mx-2">
                        {wishlistDataFound.map((sneaker, index) => (
                            <div className="col-md-3" key={index}>
                                <div className="card mb-3">
                                    <div className="position-relative"> 
                                        <Link to={`/sneakersDetails/${sneaker.sneakersInWishlist._id}`}>
                                            <img src={sneaker.sneakersInWishlist.sneakerImage} className="card-img-top bg-light object-fit-fill border img-fluid" style={{width: "350px", height: "300px"}} alt="sneaker poster"/>
                                        </Link>
                                        <span className="badge position-absolute top-0 end-0 mt-2 me-2 rounded-circle">
                                        <MdFavorite
                                        size={25}
                                        onClick={() => setAddWishlistSneakers({sneakersInWishlist: sneaker.sneakersInWishlist._id})} 
                                        style={{
                                            color: updateWishlistColor(sneaker.sneakersInWishlist._id)? "#E91E63": "grey",
                                            cursor: "pointer",
                                            transition: "color 0.0999s ease-in-out, transform 0.0999s ease",
                                            transform: liked ? "scale(1)" : "scale(1)"
                                        }}
                                        />
                                        </span>
                                    </div>
                                    <div className="card-body">
                                        <p>{sneaker.sneakersInWishlist.title}</p>
                                        <p>₹{sneaker.sneakersInWishlist.price}</p>
                                        <button className="btn btn-primary me-3" onClick={() => setAddAndCheckSneakersInCart(sneaker.sneakersInWishlist._id)}>Add To Cart</button>
                                        <Link className="btn btn-danger" to={`/checkOut/${'buynow'}/${sneaker.sneakersInWishlist._id}`}>Buy Now</Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                        </div>
                )}
            </div>
            {alertMessage.status && (
                <div className="position-fixed bottom-0 start-50 translate-middle-x">
                <div className="py-3 px-3 text-white fs-5" style={{backgroundColor: alertMessage.bgColor}} role="alert">
                    {alertMessage.status}
                </div>
                </div>
            )}
        </div>
    )

}
export default WishlistSneakersDetails;