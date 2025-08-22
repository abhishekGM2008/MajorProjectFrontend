import useFetch from "../useFetch";
import Header from "../components/Header";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const SneakersCart = () => {
    const [alertMessage, setAlertMessage] = useState({ status: null, bgColor: "" });
    const [refetchCartDetails, setRefetchCart] = useState(false);
    const [addSneakersToWishlist, setAddWishlistSneakers] = useState({ sneakersInWishlist: "" });
    const location = useLocation();
    const message = location.state?.message;

    const { data, loading, error } = useFetch(
        `https://sneakers-backend-pearl.vercel.app/sneakers/cart/all?updated=${refetchCartDetails}`
    );
    const cartSneakers = data ? data.data || data.error : [];

    const { data: wishlistData } = useFetch(
        `https://sneakers-backend-pearl.vercel.app/sneakers/wishlist/get`
    );
    const wishlistDataFound = wishlistData ? (wishlistData.data ? wishlistData.data : []) : [];

    //  fix alert on mount
    useEffect(() => {
        if (message) {
            message === "add"
                ? showAlertMessage("Sneaker Added to cart", "green")
                : showAlertMessage("Sneakers Already in Cart, Updated Quantity", "green");
            window.history.replaceState({}, document.title);
        }
    }, [message]);

    //  show alerts
    const showAlertMessage = (msg, colorName) => {
        setAlertMessage({ status: msg, bgColor: colorName });
        setTimeout(() => {
            setAlertMessage({ status: null, bgColor: "" });
        }, 2000);
    };

    // update sneakers quantity
    const updateSneakersQuantity = async (sneakid, sneakersIdToUpdate, updateType) => {
        const updateQuantityofSneakers = cartSneakers.reduce(
            (acc, curr) => {
                if (sneakid === curr.sneakersInCart._id && updateType === "increase") {
                    acc.quantity = curr.quantity + 1;
                } else if (sneakid === curr.sneakersInCart._id && updateType === "decrease") {
                    acc.quantity = curr.quantity - 1;
                }
                return acc;
            },
            { quantity: 0 }
        );

        try {
            const response = await fetch(
                `https://sneakers-backend-pearl.vercel.app/sneakers/cart/update/${sneakersIdToUpdate}`,
                {
                    method: "PUT", // use PUT
                    body: JSON.stringify(updateQuantityofSneakers),
                    headers: { "content-type": "application/json" },
                }
            );

            if (!response.ok) throw "failed to update sneakers quantity in cart.";

            const data = await response.json();
            if (data.data) {
                console.log(data.message);
                setRefetchCart((prev) => !prev);
                showAlertMessage("Sneakers Quantity Updated", "green");
            }
        } catch (error) {
            console.log(error);
        }
    };

    //  delete sneaker from cart
    const deleteSneakersFromCart = async (sneakid) => {
        try {
            const response = await fetch(
                `https://sneakers-backend-pearl.vercel.app/sneakers/cart/delete/${sneakid}`,
                { method: "DELETE" }
            );

            if (!response.ok) throw "failed to delete sneakers from cart.";

            const data = await response.json();
            if (data.data) {
                console.log(data.message);
                setRefetchCart((prev) => !prev);
                showAlertMessage("Sneakers removed from cart", "red");
            }
        } catch (error) {
            console.log(error);
        }
    };

    // check wishlist
    const checkSneakersInWishlist = (sneakersId) => {
        return wishlistDataFound.length > 0
            ? wishlistDataFound.some((curr) => sneakersId === curr.sneakersInWishlist._id)
            : false;
    };

    // add to wishlist
    useEffect(() => {
        if (addSneakersToWishlist.sneakersInWishlist.length === 24) {
            if (!checkSneakersInWishlist(addSneakersToWishlist.sneakersInWishlist)) {
                addSneakerToWishlist();
            } else {
                showAlertMessage("Sneakers Already in Wishlist", "green");
            }
        }
    }, [addSneakersToWishlist]);

    const addSneakerToWishlist = async () => {
        try {
            const response = await fetch(
                "https://sneakers-backend-pearl.vercel.app/sneakers/wishlist/add",
                {
                    method: "POST",
                    body: JSON.stringify(addSneakersToWishlist),
                    headers: { "content-type": "application/json" },
                }
            );

            if (!response.ok) throw "Failed to add Sneakers to wishlist.";

            const sneakersData = await response.json();
            if (sneakersData) {
                console.log("Success", sneakersData);
                showAlertMessage("Sneakers added to wishlist", "green");
            }
        } catch (error) {
            console.log(error);
        }
    };

    const cartSneakersIdOnly =
        cartSneakers !== "no cart sneakers found."
            ? cartSneakers.map((curr) => curr._id)
            : [""];

    const priceOfAllSneakers =
        cartSneakers !== "no cart sneakers found."
            ? cartSneakers.reduce(
                  (acc, curr) => acc + Number(curr.sneakersInCart.price * curr.quantity),
                  0
              )
            : 0;

    return (
        <div className="bg-body-secondary min-vh-100">
            <Header />
            <div className="container">
                {loading && (
                    <div className="d-flex justify-content-center">
                        <div className="spinner-border" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                )}

                <div>
                    {error ? (
                        <p>{error}</p>
                    ) : cartSneakers === "no cart sneakers found." ? (
                        <p className="fs-3 fw-bolder">{cartSneakers}</p>
                    ) : (
                        <div className="row mt-3">
                            <div className="col-md-8">
                                {cartSneakers.map((sneaker, index) => (
                                    <div className="card mb-2" key={`cart-${index}`}>
                                        <div className="row">
                                            <div className="col-md-3">
                                                <Link to={`/sneakersDetails/${sneaker.sneakersInCart._id}`}>
                                                    <img
                                                        src={sneaker.sneakersInCart.productImage}
                                                        alt="product thumbnail"
                                                        height={"200px"}
                                                        width={"200px"}
                                                    />
                                                </Link>
                                            </div>
                                            <div className="col-md-5 mb-3">
                                                <p className="fw-bolder fs-4">{sneaker.sneakersInCart.title}</p>
                                                <p className="fw-medium fs-5">₹{sneaker.sneakersInCart.price}</p>
                                                <div className="mb-2">
                                                    <button
                                                        className="me-2 bg-white rounded"
                                                        disabled={sneaker.quantity === 1}
                                                        onClick={() =>
                                                            updateSneakersQuantity(
                                                                sneaker.sneakersInCart._id,
                                                                sneaker._id,
                                                                "decrease"
                                                            )
                                                        }
                                                    >
                                                        -
                                                    </button>
                                                    <input
                                                        className="text-center rounded"
                                                        value={sneaker.quantity}
                                                        readOnly
                                                        style={{ width: "30px" }}
                                                    />
                                                    <button
                                                        className="ms-2 bg-white rounded"
                                                        onClick={() =>
                                                            updateSneakersQuantity(
                                                                sneaker.sneakersInCart._id,
                                                                sneaker._id,
                                                                "increase"
                                                            )
                                                        }
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                                <button
                                                    className="mb-2 btn btn-danger"
                                                    onClick={() => deleteSneakersFromCart(sneaker._id)}
                                                >
                                                    Remove From Cart
                                                </button>
                                                <br />
                                                <button
                                                    className="btn btn-success"
                                                    onClick={() =>
                                                        setAddWishlistSneakers({
                                                            sneakersInWishlist: sneaker.sneakersInCart._id,
                                                        })
                                                    }
                                                >
                                                    Add To Wishlist
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="col-md-4">
                                <div className="card container pb-3">
                                    <h3>Price Details</h3>
                                    <hr />
                                    <div className="d-flex flex-column gap-2">
                                        <div className="d-flex justify-content-between">
                                            <strong>
                                                Price ({cartSneakers !== "no cart products found." ? cartSneakers.length : 0} item)
                                            </strong>
                                            <span>₹{priceOfAllSneakers}</span>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <strong>Discount</strong>
                                            <span>-₹1000</span>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <strong>Delivery Charges</strong>
                                            <span>₹0</span>
                                        </div>
                                        <hr />
                                        <div className="d-flex justify-content-between">
                                            <strong>Total Price</strong>
                                            <span>₹{priceOfAllSneakers - 1000}</span>
                                        </div>
                                        <hr />
                                        <p>You will save ₹1000 on this order.</p>
                                        <Link
                                            to={`/checkOut/${"cartSneakers"}/${cartSneakersIdOnly.join(",")}`}
                                            className="btn btn-primary"
                                        >
                                            Place Order
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            
            {alertMessage.status && (
                <div className="position-fixed bottom-0 start-50 translate-middle-x">
                    <div
                        className="py-3 px-3 text-white fs-5"
                        style={{ backgroundColor: alertMessage.bgColor }}
                        role="alert"
                    >
                        {alertMessage.status}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SneakersCart;
