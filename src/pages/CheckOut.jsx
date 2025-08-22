import { Link, useParams } from "react-router-dom";
import Header from "../components/Header";
import useFetch from "../useFetch";
import { useEffect, useState } from "react";

const CheckOut = () => {
    const {orderFrom , sneakersId} = useParams();
    const cartSneakersIdOnly = sneakersId.split(",")
    const [alertMessage, setAlertMessage] = useState({ status: null, bgColor: "" });
    const [refetchCartDetails, setRefetchCart] = useState(false);
    const [addWishlistSneakers, setAddWishlistSneakers] = useState({sneakersInWishlist: ""})
    const [quantityUpdation, setQuantityUpdation] = useState(1);
    const [showOrderSuccess, setShowOrderSuccess] = useState(false);
    const [orderHistoryFormat, setOrderHistoryFormat] = useState({
        ordersFrom: '',
        loginDetails: "Abhishek",
        addressDetails: '',
        sneakQuantity: 0,
        orderedSneakersFromCart: [],
        orderedSneakersFromBuyNow: [],
        paymentMode: '',
        totalAmountPayable: 0,
        dateTimeofOrder: ''
    });

    const {data: wishlistData} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/wishlist/get`);
    const wishlistDataFound = wishlistData? wishlistData.data? wishlistData.data: []:[];

    const {data: sneakerData, loading: sneakersLoading, error: sneakersError} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/all`);
    const {data: cartData, loading: cartLoading, error: cartError} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/cart/all?updated=${refetchCartDetails}`);
    const {data, loading, error} = useFetch(`https://sneakers-backend-pearl.vercel.app/sneakers/address/get`);
    const allAddress = data?data.data || data.error : [];
    const cartsData = cartData? cartData.data || cartData.error : [];

    const sneakersDetails = sneakerData ? sneakerData.data? sneakerData.data.filter(sneaker => sneaker._id === sneakersId) : sneakerData.error : [];
    const orderSummaryData = orderFrom === "cartSneakers" ? cartData : sneakersDetails;

    const totalPriceOfSneakers = (orderSummaryData !== "No cart sneakers found." || orderSummaryData !== "no Snekaers found.") ? orderSummaryData.reduce((acc, curr) => {
        if(orderFrom === "cartSneakers"){
            acc = acc + (curr.sneakersIncart.price * curr.quantity);
        } else {
            acc = acc + (curr.price * quantityUpdation);
        }
        return acc;
    }, 0): 0;

     useEffect(() => {
        setOrderHistoryFormat(prev => ({
            ...prev, totalAmountPayable: totalPriceOfSneakers
        }));
    }, [totalPriceOfSneakers]);
    

     useEffect(() => {
        if(orderFrom === "cartSneakers"){
            console.log('from cart');
            setOrderHistoryFormat((prev) => ({
                ...prev, orderedSneakersFromCart: cartSneakersIdOnly
            }));
            console.log(orderHistoryFormat);
        }else if(orderFrom === "buynow" && sneakersId.length === 24){
            console.log("buy now");
            setOrderHistoryFormat((prev) => ({
                ...prev, orderedSneakersFromBuyNow: sneakersId
            }))
            console.log(orderHistoryFormat);
        }
    }, [orderFrom]);

        useEffect(() => {
        setOrderHistoryFormat((prev) => ({
            ...prev, ordersFrom: orderFrom
        }))
    }, [orderFrom])
    
    useEffect(() => {
        setOrderHistoryFormat(prev => ({
            ...prev, sneakQuantity: quantityUpdation
        }))
    }, [quantityUpdation]);


        //function to check if this sneakers already in wishlist or not
    const checkSneakersInWishlist = (sneakersId) => {
        const statusOfSneakersInWishlist = wishlistDataFound !== "No Wishlist Sneakers found." ? wishlistDataFound.reduce((acc, curr) => {
            if(sneakersId === curr.sneakersInWishlist._id){
                acc = true
            }
            return acc
        }, false) : false
        return statusOfSneakersInWishlist
    }

    useEffect(() => {
        if(addWishlistSneakers.sneakersInWishlist.length === 24){
            if(!checkSneakersInWishlist(addWishlistSneakers.sneakersInWishlist)){
                addSneakersToWishlist()
            }
            else {
                showAlertMessage("Sneakers already in Wishlist", "green");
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
                showAlertMessage('Sneakers added to wishlist', 'green')
                window.location.reload()
            }
        }
        catch(error){
            console.log(error)
        }
    }

        const showAlertMessage = (messages, colorName) => {
        setAlertMessage({status: messages, bgColor: colorName});
        setTimeout(() => {
            setAlertMessage({status: null, bgColor: ''});
        }, 2000); 
    };

        //function to update sneakers quantity in cart
    const updateSneakersQuantity = async (sneakid, sneakersIdToUpdate, updateType) => {
        const updateQuantityofSneakers = cartSneakers.reduce((acc, curr) => {
            if(sneakid === curr.sneakersInCart._id && updateType === 'increase'){
                acc.quantity = curr.quantity + 1
            }
            else if(sneakid === curr.sneakersInCart._id && updateType === 'decrease'){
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
                setRefetchCart((prev) => !prev)
                updateType === "increase" ? showAlertMessage("Sneakers Quantity increased", "green"): showAlertMessage("Sneakers Quantity Decreaed", "green")

            }
        }
        catch(error){
            console.log(error)
        }
    }


        const handleUpdateOrderDetails = (e) => {
        const {name, value} = e.target;
        setOrderHistoryFormat((prev) => ({
            ...prev, [name]: value
        }));
    };


     const createOrderHistory = async () => {
        const dataToAdd = {...orderHistoryFormat, dateTimeOfOrder: new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata"
          })
        };
        try{
            const response = await fetch(`https://electronic-store-backend-sepia.vercel.app/orderhistory/add`, {
                method: "POST",
                body: JSON.stringify(dataToAdd),
                headers: {
                    'content-type': 'application/json'
                }
            })

            if(!response.ok){
                throw 'failed to add order history.'
            }

            const data = await response.json();
            if(data.data){
                console.log(data.message);
                setShowOrderSuccess(true);
            }
        }
        catch (error) {
            console.log(error);
        }
    };

    
return(
            <div>
            <Header/>
            <div className="container">
            {loading && 
            <div class="d-flex justify-content-center">
                <div class="spinner-border" role="status">
                <span class="visually-hidden">Loading...</span>
                </div>
            </div>
            }
            {showOrderSuccess?(
                    <>
                    <div className="alert alert-success mb-2" role="alert">Order Placed Successfully</div>
                    <Link className="btn btn-primary" to={`/userProfile`}>Check Order History</Link>
                    </>
                ): (<div className="row">
                    <div className="col-md-8">
                        <div className="card mb-2">
                            <div className="card-header">
                                LOGIN
                            </div>
                            <div className="card-body fs-4">
                                Abhi
                            </div>
                        </div>
                        <div className="card mb-2">
                            <div className="card-header">
                                ADDRESS
                            </div>
                            <div className="card-body">
                                {error? (
                                    <p>{error}</p>
                                ): allAddress === "No addresses found."? (
                                    <>
                                    <p>{allAddress}</p>
                                    <Link to={`/userProfile`} className="btn btn-primary">Add New Address</Link>
                                    </>
                                ) :(allAddress.map((address, index) => (
                                        <label key={`address-${index}`} className="fs-4 mb-3" htmlFor="selectAddress">
                                            <input id="selectAddress" type="radio" name="addressDetails" value={` ${address.fullName}, ${address.address}, ${address.cityDistrictTown}, ${address.state}, ${address.locality}, ${address.pincode}`} onChange={handleUpdateOrderDetails}/>
                                            {` ${address.fullName}, ${address.address}, ${address.cityDistrictTown}, ${address.state}, ${address.locality}, ${address.pincode}`}
                                        </label>
                                )))}<br/>
                            </div>   
                        </div>
                        <div className="card mb-2">
                            <div className="card-header">
                                ORDER SUMMARY
                            </div>
                            <div className="card-body">
                                {sneakersError || cartError? (
                                        <p>{sneakersError || cartError}</p>
                                    ): orderSummaryData === "no cart Sneakers found." || orderSummaryData === "no Sneakers found."? (
                                        <p>{orderSummaryData}</p>
                                    ) : orderFrom === "cartSneakers"?
                                    (
                                        orderSummaryData.map((cartSneakers, index) => (
                                        <div className="card mb-2" key={`cart-${index}`}>
                                            <div className="row">
                                            <div className="col-md-3">
                                                <Link to={`/sneakersDetails/${cartSneakers.sneakersInCart._id}`}>
                                                <img src={cartSneakers.sneakersInCart.sneakersImage} alt="Sneakers thumbnail" height={'200px'} width={'200px'}/>
                                                </Link>
                                            </div>
                                            <div className="col-md-5 mb-3">
                                                <p className="fw-bolder fs-4">{cartSneakers.sneakersInCart.title}</p>
                                                <p className="fw-medium fs-5">{cartSneakers.sneakersInCart.price}</p>
                                                <div className="mb-2">
                                                <button className="me-2 bg-white rounded" disabled={cartSneakers.quantity===1? true: false} onClick={() => updateSneakersQuantity(cartSneakers.sneakersInCart._id, cartSneakers._id, "decrease")}>-</button><input className="text-center rounded" value={cartSneakers.quantity} readOnly style={{width: '30px'}}/><button className="ms-2 bg-white rounded" onClick={() => updateSneakersQuantity(cartSneakers.sneakersInCart._id, cartSneakers._id, "increase")}>+</button><br/>
                                                </div>
                                                <button className="mt-2 btn btn-success" onClick={() => setAddWishlistSneakers({sneakersInWishlist: cartSneakers.sneakersInCart._id})}>Add To Wishlist</button>
                                            </div>
                                            </div>
                                        </div>
                                    ))): (
                                        orderSummaryData.map((sneaker, index) => (
                                            <div className="card mb-2" key={`sneaker-${index}`}>
                                                <div className="row">
                                                <div className="col-md-3">
                                                    <Link to={`/sneakersDetails/${sneaker._id}`}>
                                                    <img src={sneaker.sneakersImage} alt="sneakers thumbnail" height={'200px'} width={'200px'}/>
                                                    </Link>
                                                </div>
                                                <div className="col-md-5 mb-3">
                                                    <p className="fw-bolder fs-4">{sneaker.title}</p>
                                                    <p className="fw-medium fs-5">{sneaker.price}</p>
                                                    <div className="mb-2">
                                                        <button className="me-2 bg-white rounded" disabled={quantityUpdation===1? true: false} onClick={() => setQuantityUpdation(prev => prev-1)}>-</button><input className="text-center rounded" value={quantityUpdation} readOnly style={{width: '30px'}}/><button className="ms-2 bg-white rounded" onClick={() => setQuantityUpdation(prev => prev+1)}>+</button><br/>
                                                    </div>
                                                    <button className="mt-2 btn btn-success" onClick={() => setAddWishlistSneakers({sneakersInWishlist: sneaker._id})}>Add To Wishlist</button>
                                                </div>
                                                </div>
                                            </div>
                                    )))
                                }
                            </div>
                        </div>
                        <div className="card mb-2">
                            <div className="card-header">
                                PAYMENT OPTIONS
                            </div>
                            <div className="card-body">
                                <label htmlFor={"upiPaymentOption"}>
                                    <input id="upiPaymentOption" type="radio" name="paymentMode" value={'UPI'} onChange={handleUpdateOrderDetails}/>UPI
                                </label><br/>
                                <label htmlFor={"codPaymentOption"}>
                                    <input id="codPaymentOption" type="radio" name="paymentMode" value={'Cash On Delivery'} onChange={handleUpdateOrderDetails}/>Cash On Delivery
                                </label>
                            </div>
                        </div>
                        <button className="btn btn-primary mb-5" onClick={() => createOrderHistory()}>Confirm Order</button>
                    </div>
                    <div className="col-md-4">
                        <div className="card container pb-3">
                            <h3>Price Details</h3>
                            <hr/>
                            <div className="d-flex flex-column gap-2">
                                <div className="d-flex justify-content-between">
                                    <strong>Price ({orderSummaryData.length>0? orderSummaryData.length : 0} item)</strong> 
                                    <span>₹{totalPriceOfSneakers}</span>
                                </div>
                                <div className="d-flex justify-content-between">
                                    <strong>Discount</strong> 
                                    <span>-₹1000</span>
                                </div>
                                <div className="d-flex justify-content-between">
                                    <strong>Delivery Charges</strong> 
                                    <span>₹40</span>
                                </div>
                                <hr/>
                                <div className="d-flex justify-content-between">
                                    <strong>Total Price</strong> 
                                    <span>₹{totalPriceOfSneakers-1000+40}</span>
                                </div>
                                <hr/>
                                <p>You will save ₹1000 on this order.</p>
                            </div>
                        </div>
                    </div>
                </div>)
            }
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
export default CheckOut;
