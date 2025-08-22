import { createContext, useContext } from "react";

const SneakersContext = createContext();
export default SneakersContext;

export function useSneakersContext(){ useContext(SneakersContext)};

export function SneakersContextProvider({children}){
    const a = 10;
    console.log(children)
    return(
        <div>
            <SneakersContext.Provider value={{a}}>
                {children}
            </SneakersContext.Provider>
        </div>
    )
}